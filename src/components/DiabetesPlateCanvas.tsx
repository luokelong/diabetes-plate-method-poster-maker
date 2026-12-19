import React from 'react';
import type { HostTier, PaperConfig, ThemeId } from '../types/print';
import {
  POSTER_PALETTES,
  THEME_OPTIONS,
  type PosterCategories,
} from '../data/platePosterData';
import {
  BeverageCupIcon,
  CenterPlateDiagram,
  CornerBotanicals,
  CuppedHandIcon,
  FatDropBadge,
  FistIcon,
  OpenPalmIcon,
  TwoHandsIcon,
} from './PlateVectorArt';

export interface DiabetesPlateCanvasProps {
  title: string;
  subtitle: string;
  footerNote: string;
  categories: PosterCategories;
  showPortionIcons: boolean;
  showPlatePercentages: boolean;
  showCornerBotanicals: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

/**
 * Deterministic word-wrapper for pure SVG <text> blocks (svg2pdf.js safe).
 */
function wrapTextLines(
  text: string,
  maxCharsPerLine: number,
  maxLines = 3
): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];
  if (cleaned.length <= maxCharsPerLine) return [cleaned];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word.length > maxCharsPerLine ? word.slice(0, maxCharsPerLine) : word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      if (lines.length >= maxLines) {
        return lines;
      }
      current = word.length > maxCharsPerLine ? word.slice(0, maxCharsPerLine) : word;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  // Add ellipsis if original text was truncated due to maxLines
  if (lines.length === maxLines) {
    const joined = lines.join(' ');
    if (joined.length < cleaned.length) {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] =
        last.length >= maxCharsPerLine
          ? `${last.slice(0, maxCharsPerLine - 1).trimEnd()}…`
          : `${last}…`;
    }
  }

  return lines;
}

function clampSingleLine(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

interface BulletListProps {
  items: string[];
  x: number;
  startY: number;
  maxY: number;
  maxCharsPerLine: number;
  fontSize: number;
  lineHeight: number;
  itemGap: number;
  textColor: string;
  bulletColor: string;
  fontFamily: string;
}

function SvgBulletList({
  items,
  x,
  startY,
  maxY,
  maxCharsPerLine,
  fontSize,
  lineHeight,
  itemGap,
  textColor,
  bulletColor,
  fontFamily,
}: BulletListProps) {
  const rendered: React.ReactNode[] = [];
  let cursorY = startY;

  for (let i = 0; i < items.length; i += 1) {
    const wrapped = wrapTextLines(items[i], maxCharsPerLine, 3);
    if (wrapped.length === 0) continue;

    const itemHeight = wrapped.length * lineHeight;
    if (cursorY + itemHeight > maxY + 2) {
      break;
    }

    const firstBaselineY = cursorY + fontSize * 0.85;
    rendered.push(
      <g key={`${i}-${items[i]}`}>
        <circle
          cx={x + 2}
          cy={firstBaselineY - fontSize * 0.32}
          r={1.35}
          fill={bulletColor}
        />
        {wrapped.map((line, lineIdx) => (
          <text
            key={lineIdx}
            x={x + 7.5}
            y={firstBaselineY + lineIdx * lineHeight}
            fill={textColor}
            fontFamily={fontFamily}
            fontSize={fontSize}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}
      </g>
    );

    cursorY += itemHeight + itemGap;
  }

  return <g>{rendered}</g>;
}

export function DiabetesPlateCanvas({
  title,
  subtitle,
  footerNote,
  categories,
  showPortionIcons,
  showPlatePercentages,
  showCornerBotanicals,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: DiabetesPlateCanvasProps) {
  const palette = POSTER_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;
  const isA4 = paper.id === 'a4';

  // Display header copy & dynamic scaling so long titles never collide with corner art
  const displayTitle = clampSingleLine(title || 'DIABETES', 34);
  const displaySubtitle = clampSingleLine(subtitle || 'THE PLATE METHOD', 52);
  const titleFontSize =
    displayTitle.length > 22 ? 20 : displayTitle.length > 14 ? 24 : 31;
  const subtitleFontSize =
    displaySubtitle.length > 36 ? 11.5 : displaySubtitle.length > 24 ? 13.5 : 16;

  // Responsive physical layout grid inside the 36pt safe area
  const gutter = 9.5;
  const cardRadius = 11;
  const cardStrokeW = palette.isMonochrome ? 1.05 : 1.45;

  // Vertical layout bands
  const headerBottomY = innerY + (isA4 ? 76 : 70);
  const footerReserve = 18;
  const gridAvailH = innerY + innerH - footerReserve - headerBottomY;

  const row1H = Math.round(gridAvailH * 0.275); // Top 3 cards (~174 Letter / ~186 A4)
  const row2H = Math.round(gridAvailH * 0.415); // Middle row (~262 Letter / ~280 A4)
  const row1Y = headerBottomY;
  const row2Y = row1Y + row1H + gutter;
  const row3Y = row2Y + row2H + gutter;
  const row3H = innerY + innerH - footerReserve - row3Y; // Bottom 3 cards (~176 Letter / ~190 A4)

  // Row 1 widths (3 balanced columns)
  const r1Col1W = (innerW - gutter * 2) * 0.34;
  const r1Col2W = (innerW - gutter * 2) * 0.33;
  const r1Col3W = innerW - gutter * 2 - r1Col1W - r1Col2W;
  const r1Col1X = innerX;
  const r1Col2X = r1Col1X + r1Col1W + gutter;
  const r1Col3X = r1Col2X + r1Col2W + gutter;

  // Row 2 widths (Left Beverages | Center Plate | Right Healthy Fats)
  const r2SideW = Math.round(innerW * 0.245);
  const r2LeftX = innerX;
  const r2RightX = innerX + innerW - r2SideW;
  const r2CenterW = innerW - r2SideW * 2 - gutter * 2;
  const plateCx = centerX;
  const plateCy = row2Y + row2H * 0.44;
  const plateRadius = Math.min(r2CenterW * 0.275, row2H * 0.285);

  // Row 3 widths (Fruits | Complex Carbohydrates | Cereals & Breads)
  const r3Col1W = (innerW - gutter * 2) * 0.275;
  const r3Col2W = (innerW - gutter * 2) * 0.355;
  const r3Col3W = innerW - gutter * 2 - r3Col1W - r3Col2W;
  const r3Col1X = innerX;
  const r3Col2X = r3Col1X + r3Col1W + gutter;
  const r3Col3X = r3Col2X + r3Col2W + gutter;

  // Split 2-column arrays for Non-Starchy Vegetables & Animal Protein
  const vegItems = categories.nonStarchyVeg.items;
  const vegSplit = Math.ceil(vegItems.length / 2);
  const vegColA = vegItems.slice(0, vegSplit);
  const vegColB = vegItems.slice(vegSplit);

  const animalItems = categories.animalProtein.items;
  const animalSplit = Math.ceil(animalItems.length / 2);
  const animalColA = animalItems.slice(0, animalSplit);
  const animalColB = animalItems.slice(animalSplit);

  // Title wrapping for narrow cards
  const vegTitleLines = wrapTextLines(categories.nonStarchyVeg.title, 14, 2);
  const plantTitleLines = wrapTextLines(categories.plantProtein.title, 12, 2);
  const animalTitleLines = wrapTextLines(categories.animalProtein.title, 12, 2);
  const fatTitleLines = wrapTextLines(categories.healthyFats.title, 10, 2);
  const complexTitleLines = wrapTextLines(categories.complexCarbs.title, 18, 2);

  // Adaptive density for A4 vs Letter
  const stdFontSize = isA4 ? 7.3 : 7.0;
  const stdLineH = isA4 ? 9.4 : 8.9;
  const denseFontSize = isA4 ? 6.7 : 6.45;
  const denseLineH = isA4 ? 8.6 : 8.1;

  const footerY = innerY + innerH - 3;
  const safeFooterNote = clampSingleLine(footerNote, 54);
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${displayTitle} - ${displaySubtitle} printable vector poster`}
      >
        {/* Full-bleed paper background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Optional Corner Botanicals (top-left & top-right) */}
        {showCornerBotanicals ? (
          <CornerBotanicals widthPt={widthPt} palette={palette} />
        ) : null}

        {/* ============================================================
            POSTER DISPLAY HEADER
            ============================================================ */}
        <g>
          <text
            x={centerX}
            y={innerY + 33}
            fill={palette.titleFill}
            fontFamily={palette.titleFont}
            fontSize={titleFontSize}
            fontWeight={700}
            letterSpacing={1.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {displayTitle}
          </text>
          <text
            x={centerX}
            y={innerY + 56}
            fill={palette.subtitleFill}
            fontFamily={palette.bodyFont}
            fontSize={subtitleFontSize}
            fontWeight={400}
            letterSpacing={2.2}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {displaySubtitle}
          </text>
        </g>

        {/* ============================================================
            ROW 1: NON-STARCHY VEG | PLANT PROTEIN | ANIMAL PROTEIN
            ============================================================ */}

        {/* CARD 1: Non-Starchy Vegetables */}
        <g>
          <rect
            x={r1Col1X}
            y={row1Y}
            width={r1Col1W}
            height={row1H}
            rx={cardRadius}
            fill={palette.cards.nonStarchyVeg.tint}
            stroke={palette.cards.nonStarchyVeg.border}
            strokeWidth={cardStrokeW}
          />
          {/* Title */}
          {vegTitleLines.map((line, idx) => (
            <text
              key={idx}
              x={r1Col1X + 10}
              y={row1Y + 17 + idx * 11.5}
              fill={palette.cards.nonStarchyVeg.title}
              fontFamily={palette.cardTitleFont}
              fontSize={10.2}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
          {/* Portion Guide */}
          {showPortionIcons ? (
            <g>
              <TwoHandsIcon
                x={r1Col1X + r1Col1W - 44}
                y={row1Y + 5}
                scale={0.96}
                palette={palette}
              />
              {categories.nonStarchyVeg.portionLabel ? (
                <text
                  x={r1Col1X + r1Col1W - 28}
                  y={row1Y + 39}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={5.8}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.nonStarchyVeg.portionLabel, 16)}
                </text>
              ) : null}
            </g>
          ) : null}
          {/* Two balanced bullet columns */}
          <SvgBulletList
            items={vegColA}
            x={r1Col1X + 10}
            startY={row1Y + 41}
            maxY={row1Y + row1H - 8}
            maxCharsPerLine={14}
            fontSize={stdFontSize}
            lineHeight={stdLineH}
            itemGap={2.8}
            textColor={palette.bodyText}
            bulletColor={palette.cards.nonStarchyVeg.accent}
            fontFamily={palette.bodyFont}
          />
          <SvgBulletList
            items={vegColB}
            x={r1Col1X + r1Col1W * 0.51}
            startY={row1Y + 46}
            maxY={row1Y + row1H - 8}
            maxCharsPerLine={13}
            fontSize={stdFontSize}
            lineHeight={stdLineH}
            itemGap={2.8}
            textColor={palette.bodyText}
            bulletColor={palette.cards.nonStarchyVeg.accent}
            fontFamily={palette.bodyFont}
          />
        </g>

        {/* CARD 2: Plant Protein */}
        <g>
          <rect
            x={r1Col2X}
            y={row1Y}
            width={r1Col2W}
            height={row1H}
            rx={cardRadius}
            fill={palette.cards.plantProtein.tint}
            stroke={palette.cards.plantProtein.border}
            strokeWidth={cardStrokeW}
          />
          {plantTitleLines.map((line, idx) => (
            <text
              key={idx}
              x={r1Col2X + 10}
              y={row1Y + 17 + idx * 12}
              fill={palette.cards.plantProtein.title}
              fontFamily={palette.cardTitleFont}
              fontSize={10.8}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
          {showPortionIcons ? (
            <g>
              <CuppedHandIcon
                x={r1Col2X + r1Col2W - 56}
                y={row1Y + 6}
                scale={1.15}
                palette={palette}
              />
              {categories.plantProtein.portionLabel ? (
                <text
                  x={r1Col2X + r1Col2W - 34}
                  y={row1Y + 36}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={5.8}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.plantProtein.portionLabel, 16)}
                </text>
              ) : null}
            </g>
          ) : null}
          <SvgBulletList
            items={categories.plantProtein.items}
            x={r1Col2X + 10}
            startY={row1Y + 41}
            maxY={row1Y + row1H - 8}
            maxCharsPerLine={isA4 ? 32 : 34}
            fontSize={denseFontSize}
            lineHeight={denseLineH}
            itemGap={3.0}
            textColor={palette.bodyText}
            bulletColor={palette.cards.plantProtein.accent}
            fontFamily={palette.bodyFont}
          />
        </g>

        {/* CARD 3: Animal Protein */}
        <g>
          <rect
            x={r1Col3X}
            y={row1Y}
            width={r1Col3W}
            height={row1H}
            rx={cardRadius}
            fill={palette.cards.animalProtein.tint}
            stroke={palette.cards.animalProtein.border}
            strokeWidth={cardStrokeW}
          />
          {animalTitleLines.map((line, idx) => (
            <text
              key={idx}
              x={r1Col3X + 10}
              y={row1Y + 17 + idx * 12}
              fill={palette.cards.animalProtein.title}
              fontFamily={palette.cardTitleFont}
              fontSize={10.8}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
          {showPortionIcons ? (
            <g>
              <OpenPalmIcon
                x={r1Col3X + r1Col3W - 60}
                y={row1Y + 5}
                scale={0.96}
                palette={palette}
              />
              {categories.animalProtein.portionLabel ? (
                <text
                  x={r1Col3X + r1Col3W - 21}
                  y={row1Y + 21}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={5.8}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.animalProtein.portionLabel, 13)}
                </text>
              ) : null}
            </g>
          ) : null}
          <SvgBulletList
            items={animalColA}
            x={r1Col3X + 10}
            startY={row1Y + 41}
            maxY={row1Y + row1H - 8}
            maxCharsPerLine={14}
            fontSize={stdFontSize}
            lineHeight={stdLineH}
            itemGap={2.3}
            textColor={palette.bodyText}
            bulletColor={palette.cards.animalProtein.accent}
            fontFamily={palette.bodyFont}
          />
          <SvgBulletList
            items={animalColB}
            x={r1Col3X + r1Col3W * 0.52}
            startY={row1Y + 41}
            maxY={row1Y + row1H - 8}
            maxCharsPerLine={13}
            fontSize={stdFontSize}
            lineHeight={stdLineH}
            itemGap={2.8}
            textColor={palette.bodyText}
            bulletColor={palette.cards.animalProtein.accent}
            fontFamily={palette.bodyFont}
          />
        </g>

        {/* ============================================================
            ROW 2: BEVERAGES | CENTER PLATE DIAGRAM | HEALTHY FATS
            ============================================================ */}

        {/* CARD 4: Beverages (Left) */}
        <g>
          <rect
            x={r2LeftX}
            y={row2Y}
            width={r2SideW}
            height={row2H}
            rx={cardRadius}
            fill={palette.cards.beverages.tint}
            stroke={palette.cards.beverages.border}
            strokeWidth={cardStrokeW}
          />
          <text
            x={r2LeftX + 10}
            y={row2Y + 19}
            fill={palette.cards.beverages.title}
            fontFamily={palette.cardTitleFont}
            fontSize={11}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {clampSingleLine(categories.beverages.title, 18)}
          </text>
          {showPortionIcons ? (
            <g>
              <BeverageCupIcon
                x={r2LeftX + r2SideW - 32}
                y={row2Y + 56}
                scale={0.95}
                palette={palette}
              />
              {categories.beverages.portionLabel ? (
                <text
                  x={r2LeftX + r2SideW - 19}
                  y={row2Y + 89}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={6.1}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.beverages.portionLabel, 10)}
                </text>
              ) : null}
            </g>
          ) : null}
          <SvgBulletList
            items={categories.beverages.items}
            x={r2LeftX + 9}
            startY={row2Y + 29}
            maxY={row2Y + row2H - 8}
            maxCharsPerLine={showPortionIcons ? 17 : 22}
            fontSize={denseFontSize}
            lineHeight={denseLineH + 0.5}
            itemGap={3.3}
            textColor={palette.bodyText}
            bulletColor={palette.cards.beverages.accent}
            fontFamily={palette.bodyFont}
          />
        </g>

        {/* CENTERPIECE: Illustrated 9-Inch Diabetes Plate Diagram */}
        <CenterPlateDiagram
          cx={plateCx}
          cy={plateCy}
          radius={plateRadius}
          showPercentages={showPlatePercentages}
          palette={palette}
        />

        {/* CARD 5: Healthy Fats (Right) */}
        <g>
          <rect
            x={r2RightX}
            y={row2Y}
            width={r2SideW}
            height={row2H}
            rx={cardRadius}
            fill={palette.cards.healthyFats.tint}
            stroke={palette.cards.healthyFats.border}
            strokeWidth={cardStrokeW}
          />
          {fatTitleLines.map((line, idx) => (
            <text
              key={idx}
              x={r2RightX + 10}
              y={row2Y + 18 + idx * 12}
              fill={palette.cards.healthyFats.title}
              fontFamily={palette.cardTitleFont}
              fontSize={10.8}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
          {showPortionIcons ? (
            <FatDropBadge
              x={r2RightX + r2SideW - 31}
              y={row2Y + 8}
              label={categories.healthyFats.portionLabel}
              palette={palette}
            />
          ) : null}
          <SvgBulletList
            items={categories.healthyFats.items}
            x={r2RightX + 10}
            startY={row2Y + 42}
            maxY={row2Y + row2H - 10}
            maxCharsPerLine={19}
            fontSize={isA4 ? 7.8 : 7.4}
            lineHeight={isA4 ? 10.6 : 10.0}
            itemGap={5.2}
            textColor={palette.bodyText}
            bulletColor={palette.cards.healthyFats.accent}
            fontFamily={palette.bodyFont}
          />
        </g>

        {/* ============================================================
            ROW 3: FRUITS | COMPLEX CARBOHYDRATES | CEREALS & BREADS
            ============================================================ */}

        {/* CARD 6: Fruits */}
        <g>
          <rect
            x={r3Col1X}
            y={row3Y}
            width={r3Col1W}
            height={row3H}
            rx={cardRadius}
            fill={palette.cards.fruits.tint}
            stroke={palette.cards.fruits.border}
            strokeWidth={cardStrokeW}
          />
          <text
            x={r3Col1X + r3Col1W / 2}
            y={row3Y + 21}
            fill={palette.cards.fruits.title}
            fontFamily={palette.cardTitleFont}
            fontSize={13}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {clampSingleLine(categories.fruits.title, 18)}
          </text>
          <SvgBulletList
            items={categories.fruits.items}
            x={r3Col1X + 11}
            startY={row3Y + 32}
            maxY={row3Y + row3H - 10}
            maxCharsPerLine={showPortionIcons ? 13 : 20}
            fontSize={isA4 ? 7.9 : 7.5}
            lineHeight={isA4 ? 10.4 : 9.8}
            itemGap={4.0}
            textColor={palette.bodyText}
            bulletColor={palette.cards.fruits.accent}
            fontFamily={palette.bodyFont}
          />
          {showPortionIcons ? (
            <g>
              <FistIcon
                x={r3Col1X + r3Col1W - 44}
                y={row3Y + row3H * 0.38}
                scale={1.15}
                palette={palette}
              />
              {categories.fruits.portionLabel ? (
                <text
                  x={r3Col1X + r3Col1W - 26}
                  y={row3Y + row3H * 0.38 + 43}
                  fill={palette.bodyText}
                  fontFamily={palette.bodyFont}
                  fontSize={7.2}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.fruits.portionLabel, 12)}
                </text>
              ) : null}
            </g>
          ) : null}
        </g>

        {/* CARD 7: Complex Carbohydrates */}
        <g>
          <rect
            x={r3Col2X}
            y={row3Y}
            width={r3Col2W}
            height={row3H}
            rx={cardRadius}
            fill={palette.cards.complexCarbs.tint}
            stroke={palette.cards.complexCarbs.border}
            strokeWidth={cardStrokeW}
          />
          {complexTitleLines.map((line, idx) => (
            <text
              key={idx}
              x={r3Col2X + 11}
              y={row3Y + 17 + idx * 12}
              fill={palette.cards.complexCarbs.title}
              fontFamily={palette.cardTitleFont}
              fontSize={10.8}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
          {categories.complexCarbs.subheading ? (
            <text
              x={r3Col2X + 11}
              y={row3Y + 41}
              fill={palette.bodyText}
              fontFamily={palette.bodyFont}
              fontSize={7.4}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {clampSingleLine(categories.complexCarbs.subheading, 28)}
            </text>
          ) : null}
          <SvgBulletList
            items={categories.complexCarbs.items}
            x={r3Col2X + 11}
            startY={row3Y + (categories.complexCarbs.subheading ? 48 : 40)}
            maxY={row3Y + row3H - 9}
            maxCharsPerLine={showPortionIcons ? 24 : 33}
            fontSize={denseFontSize}
            lineHeight={denseLineH + 0.3}
            itemGap={3.8}
            textColor={palette.bodyText}
            bulletColor={palette.cards.complexCarbs.accent}
            fontFamily={palette.bodyFont}
          />
          {showPortionIcons ? (
            <g>
              <FistIcon
                x={r3Col2X + r3Col2W - 38}
                y={row3Y + row3H * 0.38}
                scale={0.95}
                palette={palette}
              />
              {categories.complexCarbs.portionLabel ? (
                <text
                  x={r3Col2X + r3Col2W - 23}
                  y={row3Y + row3H * 0.38 + 36}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={6.2}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.complexCarbs.portionLabel, 12)}
                </text>
              ) : null}
            </g>
          ) : null}
        </g>

        {/* CARD 8: Cereals & Whole Grain Breads (Dual Sub-Card) */}
        <g>
          <rect
            x={r3Col3X}
            y={row3Y}
            width={r3Col3W}
            height={row3H}
            rx={cardRadius}
            fill={palette.cards.cerealsBreads.tint}
            stroke={palette.cards.cerealsBreads.border}
            strokeWidth={cardStrokeW}
          />
          {/* Top Sub-Section: Cereals */}
          <text
            x={r3Col3X + 10}
            y={row3Y + 15}
            fill={palette.cards.cerealsBreads.title}
            fontFamily={palette.cardTitleFont}
            fontSize={8.4}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {clampSingleLine(categories.cerealsBreads.primarySubheading, 24)}
          </text>
          <SvgBulletList
            items={categories.cerealsBreads.primaryItems}
            x={r3Col3X + 10}
            startY={row3Y + 21}
            maxY={row3Y + row3H * 0.49}
            maxCharsPerLine={showPortionIcons ? 24 : 33}
            fontSize={isA4 ? 6.5 : 6.2}
            lineHeight={isA4 ? 8.3 : 7.8}
            itemGap={2.0}
            textColor={palette.bodyText}
            bulletColor={palette.cards.cerealsBreads.accent}
            fontFamily={palette.bodyFont}
          />
          {showPortionIcons ? (
            <g>
              <FistIcon
                x={r3Col3X + r3Col3W - 35}
                y={row3Y + 10}
                scale={0.82}
                palette={palette}
              />
              {categories.cerealsBreads.primaryPortionLabel ? (
                <text
                  x={r3Col3X + r3Col3W - 22}
                  y={row3Y + 41}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={5.8}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.cerealsBreads.primaryPortionLabel, 11)}
                </text>
              ) : null}
            </g>
          ) : null}

          {/* Subtle hairline divider between Cereals & Whole Grain Breads */}
          <line
            x1={r3Col3X + 10}
            y1={row3Y + row3H * 0.51}
            x2={r3Col3X + r3Col3W - 10}
            y2={row3Y + row3H * 0.51}
            stroke={palette.cards.cerealsBreads.border}
            strokeWidth={0.5}
            strokeDasharray="2 2"
          />

          {/* Bottom Sub-Section: Whole Grain Breads */}
          <text
            x={r3Col3X + 10}
            y={row3Y + row3H * 0.51 + 12}
            fill={palette.cards.cerealsBreads.title}
            fontFamily={palette.cardTitleFont}
            fontSize={8.4}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {clampSingleLine(categories.cerealsBreads.secondarySubheading, 24)}
          </text>
          <SvgBulletList
            items={categories.cerealsBreads.secondaryItems}
            x={r3Col3X + 10}
            startY={row3Y + row3H * 0.51 + 18}
            maxY={row3Y + row3H - 7}
            maxCharsPerLine={showPortionIcons ? 24 : 33}
            fontSize={isA4 ? 6.5 : 6.1}
            lineHeight={isA4 ? 8.1 : 7.6}
            itemGap={1.9}
            textColor={palette.bodyText}
            bulletColor={palette.cards.cerealsBreads.accent}
            fontFamily={palette.bodyFont}
          />
          {showPortionIcons ? (
            <g>
              <FistIcon
                x={r3Col3X + r3Col3W - 35}
                y={row3Y + row3H * 0.51 + 15}
                scale={0.82}
                palette={palette}
              />
              {categories.cerealsBreads.secondaryPortionLabel ? (
                <text
                  x={r3Col3X + r3Col3W - 22}
                  y={row3Y + row3H * 0.51 + 46}
                  fill={palette.mutedText}
                  fontFamily={palette.bodyFont}
                  fontSize={5.8}
                  fontWeight={600}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(categories.cerealsBreads.secondaryPortionLabel, 11)}
                </text>
              ) : null}
            </g>
          ) : null}
        </g>

        {/* ============================================================
            FOOTER METADATA & CONDITIONAL FREE WATERMARK
            ============================================================ */}
        {safeFooterNote ? (
          <text
            x={innerX + 2}
            y={footerY}
            fill={palette.mutedText}
            fontFamily={palette.bodyFont}
            fontSize={6.5}
            fontWeight={400}
            textAnchor="start"
            dominantBaseline="alphabetic"
          >
            {safeFooterNote}
          </text>
        ) : null}

        {showFreeWatermark ? (
          <text
            x={centerX}
            y={footerY}
            fill="#999999"
            fontFamily={palette.bodyFont}
            fontSize={7.4}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}

        <text
          x={innerX + innerW - 2}
          y={footerY}
          fill={palette.mutedText}
          fontFamily={palette.bodyFont}
          fontSize={6.5}
          fontWeight={600}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          50% Veg · 25% Protein · 25% Carbs
        </text>
      </svg>
    </div>
  );
}
