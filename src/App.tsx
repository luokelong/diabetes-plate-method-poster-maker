import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { DiabetesPlateCanvas } from './components/DiabetesPlateCanvas';
import type { HostContext, HostTier, PaperSize, ToastNotice } from './types/print';
import {
  CATEGORY_META_LIST,
  CLASSIC_CATEGORIES,
  DEFAULT_POSTER_STATE,
  DIET_PRESETS,
  THEME_OPTIONS,
  TOOL_SLUG,
  cloneCategories,
  sanitizePosterFormState,
  type CategoryId,
  type DietPresetId,
  type PosterCategories,
  type PosterFormState,
} from './data/platePosterData';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

function toSafeFilename(rawTitle: string, rawSubtitle: string): string {
  const combined = `${rawTitle.trim()} ${rawSubtitle.trim()}`.trim();
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
  return `${slug || TOOL_SLUG}.pdf`;
}

interface LineListTextareaProps {
  id: string;
  items: string[];
  syncKey: string;
  rows?: number;
  maxItems: number;
  placeholder: string;
  onChangeItems: (nextItems: string[]) => void;
}

/**
 * Allows pressing Enter and editing blank lines smoothly without swallowing newlines,
 * while immediately syncing cleaned non-empty items to the live vector poster.
 */
function LineListTextarea({
  id,
  items,
  syncKey,
  rows = 6,
  maxItems,
  placeholder,
  onChangeItems,
}: LineListTextareaProps) {
  const [draftText, setDraftText] = useState(() => items.join('\n'));

  useEffect(() => {
    setDraftText(items.join('\n'));
    // Re-sync strictly when the active category, preset, or reset version changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncKey]);

  const handleChange = (value: string) => {
    setDraftText(value);
    const parsed = value
      .split(/\r?\n/)
      .map((line) => line.trim().slice(0, 80))
      .filter((line) => line.length > 0)
      .slice(0, maxItems);
    onChangeItems(parsed);
  };

  return (
    <textarea
      id={id}
      rows={rows}
      value={draftText}
      onChange={(e) => handleChange(e.target.value)}
      placeholder={placeholder}
      spellCheck={false}
      className="w-full px-3 py-2 text-base lg:text-sm leading-relaxed text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y"
    />
  );
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState<PosterFormState>(
    FORM_STORAGE_KEY,
    DEFAULT_POSTER_STATE,
    sanitizePosterFormState
  );
  const {
    title,
    subtitle,
    footerNote,
    activePresetId,
    showPortionIcons,
    showPlatePercentages,
    showCornerBotanicals,
    categories,
    paperSize,
    themeId,
  } = formState;

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<CategoryId>('nonStarchyVeg');
  const [editorSyncVersion, setEditorSyncVersion] = useState(0);

  const updateFormField = useCallback(
    <K extends keyof PosterFormState>(field: K, value: PosterFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const updateCategories = useCallback(
    (updater: (prev: PosterCategories) => PosterCategories) => {
      setFormState((prev) => ({
        ...prev,
        activePresetId: 'custom',
        categories: updater(prev.categories),
      }));
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = SHEET_PAGE_COUNT;
  }, []);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleApplyPreset = useCallback(
    (presetId: Exclude<DietPresetId, 'custom'>) => {
      const found = DIET_PRESETS.find((preset) => preset.id === presetId);
      if (!found) return;
      setFormState((prev) => ({
        ...prev,
        activePresetId: presetId,
        categories: cloneCategories(found.categories),
      }));
      setEditorSyncVersion((v) => v + 1);
      showToast({
        tone: 'info',
        title: `${found.name} preset applied`,
        detail: 'Updated all 8 food categories. You can customize any item below.',
      });
    },
    [setFormState, showToast]
  );

  const handleRestoreCategory = useCallback(
    (catId: CategoryId) => {
      const sourcePreset =
        DIET_PRESETS.find((p) => p.id === activePresetId)?.categories ??
        CLASSIC_CATEGORIES;
      setFormState((prev) => {
        const nextCats = cloneCategories(prev.categories);
        if (catId === 'complexCarbs') {
          nextCats.complexCarbs = {
            ...sourcePreset.complexCarbs,
            items: [...sourcePreset.complexCarbs.items],
          };
        } else if (catId === 'cerealsBreads') {
          nextCats.cerealsBreads = {
            ...sourcePreset.cerealsBreads,
            primaryItems: [...sourcePreset.cerealsBreads.primaryItems],
            secondaryItems: [...sourcePreset.cerealsBreads.secondaryItems],
          };
        } else {
          nextCats[catId] = {
            ...sourcePreset[catId],
            items: [...sourcePreset[catId].items],
          };
        }
        return { ...prev, categories: nextCats };
      });
      setEditorSyncVersion((v) => v + 1);
    },
    [activePresetId, setFormState]
  );

  const handleReset = useCallback(() => {
    setFormState({
      ...DEFAULT_POSTER_STATE,
      categories: cloneCategories(CLASSIC_CATEGORIES),
    });
    setEditorSyncVersion((v) => v + 1);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored Classic Plate foods, US Letter paper size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(title, subtitle);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount: SHEET_PAGE_COUNT,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, SHEET_PAGE_COUNT);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const activeCategoryMeta =
    CATEGORY_META_LIST.find((meta) => meta.id === selectedCategoryId) ??
    CATEGORY_META_LIST[0];

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const renderCategoryEditor = () => {
    const syncKey = `${selectedCategoryId}:${editorSyncVersion}`;

    if (selectedCategoryId === 'complexCarbs') {
      const cat = categories.complexCarbs;
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label htmlFor="cat-title" className="text-xs font-medium text-slate-700 block">
                Card Title
              </label>
              <input
                id="cat-title"
                type="text"
                value={cat.title}
                maxLength={42}
                onChange={(e) =>
                  updateCategories((prev) => ({
                    ...prev,
                    complexCarbs: { ...prev.complexCarbs, title: e.target.value },
                  }))
                }
                className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="cat-portion" className="text-xs font-medium text-slate-700 block">
                Portion Label
              </label>
              <input
                id="cat-portion"
                type="text"
                value={cat.portionLabel}
                maxLength={24}
                onChange={(e) =>
                  updateCategories((prev) => ({
                    ...prev,
                    complexCarbs: { ...prev.complexCarbs, portionLabel: e.target.value },
                  }))
                }
                className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="cat-subhead" className="text-xs font-medium text-slate-700 block">
              Subheading
            </label>
            <input
              id="cat-subhead"
              type="text"
              value={cat.subheading}
              maxLength={36}
              onChange={(e) =>
                updateCategories((prev) => ({
                  ...prev,
                  complexCarbs: { ...prev.complexCarbs, subheading: e.target.value },
                }))
              }
              className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="cat-items" className="text-xs font-medium text-slate-700">
                Food Items (one per line)
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {cat.items.length} items
              </span>
            </div>
            <LineListTextarea
              id="cat-items"
              items={cat.items}
              syncKey={syncKey}
              rows={5}
              maxItems={12}
              placeholder="Quinoa (Lower in Carbs than Rice)"
              onChangeItems={(nextItems) =>
                updateCategories((prev) => ({
                  ...prev,
                  complexCarbs: { ...prev.complexCarbs, items: nextItems },
                }))
              }
            />
          </div>
        </div>
      );
    }

    if (selectedCategoryId === 'cerealsBreads') {
      const cat = categories.cerealsBreads;
      return (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label htmlFor="cb-sub1" className="text-xs font-medium text-slate-700 block">
                  Top Section Heading
                </label>
                <input
                  id="cb-sub1"
                  type="text"
                  value={cat.primarySubheading}
                  maxLength={32}
                  onChange={(e) =>
                    updateCategories((prev) => ({
                      ...prev,
                      cerealsBreads: {
                        ...prev.cerealsBreads,
                        primarySubheading: e.target.value,
                      },
                    }))
                  }
                  className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cb-port1" className="text-xs font-medium text-slate-700 block">
                  Portion Label
                </label>
                <input
                  id="cb-port1"
                  type="text"
                  value={cat.primaryPortionLabel}
                  maxLength={24}
                  onChange={(e) =>
                    updateCategories((prev) => ({
                      ...prev,
                      cerealsBreads: {
                        ...prev.cerealsBreads,
                        primaryPortionLabel: e.target.value,
                      },
                    }))
                  }
                  className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="cb-items1" className="text-xs font-medium text-slate-700">
                  Cereals (one per line)
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {cat.primaryItems.length} items
                </span>
              </div>
              <LineListTextarea
                id="cb-items1"
                items={cat.primaryItems}
                syncKey={`${syncKey}:p`}
                rows={4}
                maxItems={10}
                placeholder="Chia Seed Pudding"
                onChangeItems={(nextItems) =>
                  updateCategories((prev) => ({
                    ...prev,
                    cerealsBreads: { ...prev.cerealsBreads, primaryItems: nextItems },
                  }))
                }
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label htmlFor="cb-sub2" className="text-xs font-medium text-slate-700 block">
                  Bottom Section Heading
                </label>
                <input
                  id="cb-sub2"
                  type="text"
                  value={cat.secondarySubheading}
                  maxLength={32}
                  onChange={(e) =>
                    updateCategories((prev) => ({
                      ...prev,
                      cerealsBreads: {
                        ...prev.cerealsBreads,
                        secondarySubheading: e.target.value,
                      },
                    }))
                  }
                  className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cb-port2" className="text-xs font-medium text-slate-700 block">
                  Portion Label
                </label>
                <input
                  id="cb-port2"
                  type="text"
                  value={cat.secondaryPortionLabel}
                  maxLength={24}
                  onChange={(e) =>
                    updateCategories((prev) => ({
                      ...prev,
                      cerealsBreads: {
                        ...prev.cerealsBreads,
                        secondaryPortionLabel: e.target.value,
                      },
                    }))
                  }
                  className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="cb-items2" className="text-xs font-medium text-slate-700">
                  Whole Grain Breads (one per line)
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {cat.secondaryItems.length} items
                </span>
              </div>
              <LineListTextarea
                id="cb-items2"
                items={cat.secondaryItems}
                syncKey={`${syncKey}:s`}
                rows={4}
                maxItems={10}
                placeholder="Flaxseed Bread"
                onChangeItems={(nextItems) =>
                  updateCategories((prev) => ({
                    ...prev,
                    cerealsBreads: { ...prev.cerealsBreads, secondaryItems: nextItems },
                  }))
                }
              />
            </div>
          </div>
        </div>
      );
    }

    const cat = categories[selectedCategoryId];
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label htmlFor="cat-title" className="text-xs font-medium text-slate-700 block">
              Card Title
            </label>
            <input
              id="cat-title"
              type="text"
              value={cat.title}
              maxLength={42}
              onChange={(e) =>
                updateCategories((prev) => ({
                  ...prev,
                  [selectedCategoryId]: {
                    ...prev[selectedCategoryId],
                    title: e.target.value,
                  },
                }))
              }
              className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cat-portion" className="text-xs font-medium text-slate-700 block">
              Portion Label
            </label>
            <input
              id="cat-portion"
              type="text"
              value={cat.portionLabel}
              maxLength={24}
              onChange={(e) =>
                updateCategories((prev) => ({
                  ...prev,
                  [selectedCategoryId]: {
                    ...prev[selectedCategoryId],
                    portionLabel: e.target.value,
                  },
                }))
              }
              className="w-full min-h-[38px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="cat-items" className="text-xs font-medium text-slate-700">
              Food Items (one per line)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {cat.items.length} items
            </span>
          </div>
          <LineListTextarea
            id="cat-items"
            items={cat.items}
            syncKey={syncKey}
            rows={selectedCategoryId === 'nonStarchyVeg' || selectedCategoryId === 'animalProtein' ? 7 : 6}
            maxItems={20}
            placeholder="Enter one food per line"
            onChangeItems={(nextItems) =>
              updateCategories((prev) => ({
                ...prev,
                [selectedCategoryId]: {
                  ...prev[selectedCategoryId],
                  items: nextItems,
                },
              }))
            }
          />
        </div>
      </div>
    );
  };

  const controls = (
    <>
      {/* 1. Poster Header & Presets */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Poster Header &amp; Presets
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="poster-title" className="text-xs font-medium text-slate-700">
              Poster Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {title.length}/48
            </span>
          </div>
          <input
            id="poster-title"
            type="text"
            value={title}
            maxLength={48}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="DIABETES"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="poster-subtitle" className="text-xs font-medium text-slate-700">
              Subtitle
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {subtitle.length}/64
            </span>
          </div>
          <input
            id="poster-subtitle"
            type="text"
            value={subtitle}
            maxLength={64}
            onChange={(e) => updateFormField('subtitle', e.target.value)}
            placeholder="THE PLATE METHOD"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="poster-footer" className="text-xs font-medium text-slate-700">
              Footer Note
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {footerNote.length}/90
            </span>
          </div>
          <input
            id="poster-footer"
            type="text"
            value={footerNote}
            maxLength={90}
            onChange={(e) => updateFormField('footerNote', e.target.value)}
            placeholder="9-inch plate guide · Consult your healthcare provider"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Diet Presets */}
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Diet Presets</span>
            <span className="text-[11px] text-slate-400">
              {activePresetId === 'custom' ? 'Custom edits' : '1-click fill'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Diet presets">
            {DIET_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="block text-xs font-semibold leading-tight truncate">
                    {preset.name}
                  </span>
                  <span
                    className={`block text-[10px] leading-snug mt-0.5 truncate ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {preset.summary}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Guide Toggles */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-medium text-slate-700 block">Visual Guides</span>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showPortionIcons}
                onChange={(e) => updateFormField('showPortionIcons', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
              />
              <span>Show hand-portion &amp; cup guides</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showPlatePercentages}
                onChange={(e) => updateFormField('showPlatePercentages', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
              />
              <span>Show plate ratio labels (50% / 25% / 25%)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showCornerBotanicals}
                onChange={(e) => updateFormField('showCornerBotanicals', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
              />
              <span>Show corner produce accents</span>
            </label>
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Food Categories (8-Section Item-by-Item Editor) */}
      <section aria-labelledby="section-categories" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-categories" className="text-xs font-semibold text-slate-900">
            2. Food Categories
          </h2>
          <button
            type="button"
            onClick={() => handleRestoreCategory(selectedCategoryId)}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Restore Section
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Poster food categories"
          className="grid grid-cols-2 gap-1.5"
        >
          {CATEGORY_META_LIST.map((catMeta) => {
            const isSelected = selectedCategoryId === catMeta.id;
            return (
              <button
                key={catMeta.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategoryId(catMeta.id)}
                className={`px-2.5 py-2 rounded-lg text-xs font-medium text-left truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-[0_1px_2px_rgba(15,23,42,0.1)]'
                    : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/75 hover:text-slate-900'
                }`}
              >
                {catMeta.shortLabel}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 leading-snug">
          {activeCategoryMeta.helperText}
        </p>

        {renderCategoryEditor()}
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Kitchen Display Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 32–65 lb (120–176 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Shrink to Fit&rdquo; in your PDF viewer so the 36 pt safe margins and
          card borders align evenly for framing or refrigerator magnets.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Laminate for Kitchen Use
          </strong>
          For daily meal prep, slip the printed chart into a matte laminating pouch or an
          8.5 × 11 in (or A4) frame to protect against kitchen splashes.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Razor-Sharp Vector Art
          </strong>
          The plate diagram, food icons, hand-portion guides, and food lists export as 100%
          scalable vector paths that stay crisp even when enlarged at a print shop.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Diabetes Plate Method Poster Maker"
      toolSubtitle="100% vector nutrition wall chart"
      paper={paper}
      pageCount={SHEET_PAGE_COUNT}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <DiabetesPlateCanvas
          title={title}
          subtitle={subtitle}
          footerNote={footerNote}
          categories={categories}
          showPortionIcons={showPortionIcons}
          showPlatePercentages={showPlatePercentages}
          showCornerBotanicals={showCornerBotanicals}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
