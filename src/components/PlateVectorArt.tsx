import React from 'react';
import type { PlatePosterPalette } from '../data/platePosterData';

interface PaletteProps {
  palette: PlatePosterPalette;
}

/**
 * Pure-SVG flat-vector organic corner produce accents (top-left and top-right).
 * Strictly uses flat fills and strokes with zero filters, masks, or clip-paths
 * for 100% svg2pdf.js vector compatibility.
 */
export function CornerBotanicals({
  widthPt,
  palette,
}: {
  widthPt: number;
  palette: PlatePosterPalette;
}) {
  const mono = palette.isMonochrome;
  const leafFill = palette.cornerLeafFill;
  const leafStroke = mono ? '#777777' : 'none';
  const citrusFill = palette.cornerCitrusFill;
  const berryFill = palette.cornerBerryFill;
  const seedFill = palette.cornerSeedFill;
  const greenLeaf = mono ? '#555555' : '#5F8241';
  const yellowMelon = mono ? '#D4D4D4' : '#F6CC6B';
  const dragonWhite = mono ? '#FFFFFF' : '#FDF8F5';

  return (
    <g>
      {/* Top-Left Botanical Cluster */}
      <g transform="translate(10, 10)">
        {/* Soft organic sage wash */}
        <path
          d="M 0 0 L 118 0 C 110 26 98 46 80 58 C 60 72 34 78 14 96 C 6 104 2 108 0 108 Z"
          fill={leafFill}
          stroke={leafStroke}
          strokeWidth={mono ? 0.6 : 0}
        />
        {/* Dragonfruit half */}
        <path
          d="M 14 2 C 14 22 30 34 48 34 C 66 34 78 22 78 2 Z"
          fill={berryFill}
        />
        <path
          d="M 20 2 C 20 18 33 28 48 28 C 63 28 72 18 72 2 Z"
          fill={dragonWhite}
        />
        <circle cx={34} cy={12} r={1.2} fill={seedFill} />
        <circle cx={44} cy={18} r={1.2} fill={seedFill} />
        <circle cx={52} cy={10} r={1.2} fill={seedFill} />
        <circle cx={60} cy={16} r={1.2} fill={seedFill} />
        <circle cx={40} cy={8} r={1.1} fill={seedFill} />
        {/* Citrus orange */}
        <ellipse cx={96} cy={18} rx={22} ry={15} fill={citrusFill} />
        <path
          d="M 88 10 C 92 6 102 6 106 10"
          fill="none"
          stroke={mono ? '#333333' : '#FFFFFF'}
          strokeWidth={1}
          strokeLinecap="round"
        />
        {/* Golden lemon/mango accent */}
        <path
          d="M 32 48 C 44 36 62 38 66 52 C 70 64 56 76 42 74 C 28 72 24 56 32 48 Z"
          fill={yellowMelon}
        />
        {/* Berry */}
        <circle cx={22} cy={42} r={8} fill={berryFill} />
        <path
          d="M 18 34 L 22 38 L 26 34 L 24 31 L 20 31 Z"
          fill={greenLeaf}
        />
        {/* Small leaf sprig */}
        <path
          d="M 76 44 C 82 36 92 36 94 44 C 88 50 78 50 76 44 Z"
          fill={greenLeaf}
        />
        {/* Avocado half at lower left */}
        <ellipse
          cx={26}
          cy={86}
          rx={10}
          ry={14}
          transform="rotate(24 26 86)"
          fill={greenLeaf}
        />
        <ellipse
          cx={26}
          cy={86}
          rx={6.5}
          ry={10}
          transform="rotate(24 26 86)"
          fill={mono ? '#F5F5F5' : '#E3EDBE'}
        />
        <circle cx={25} cy={88} r={4} fill={seedFill} />
      </g>

      {/* Top-Right Botanical Cluster (mirrored symmetrically) */}
      <g transform={`translate(${widthPt - 10}, 10) scale(-1, 1)`}>
        <path
          d="M 0 0 L 118 0 C 110 26 98 46 80 58 C 60 72 34 78 14 96 C 6 104 2 108 0 108 Z"
          fill={leafFill}
          stroke={leafStroke}
          strokeWidth={mono ? 0.6 : 0}
        />
        <path
          d="M 14 2 C 14 22 30 34 48 34 C 66 34 78 22 78 2 Z"
          fill={berryFill}
        />
        <path
          d="M 20 2 C 20 18 33 28 48 28 C 63 28 72 18 72 2 Z"
          fill={dragonWhite}
        />
        <circle cx={34} cy={12} r={1.2} fill={seedFill} />
        <circle cx={44} cy={18} r={1.2} fill={seedFill} />
        <circle cx={52} cy={10} r={1.2} fill={seedFill} />
        <circle cx={60} cy={16} r={1.2} fill={seedFill} />
        <ellipse cx={96} cy={18} rx={20} ry={14} fill={citrusFill} />
        <path
          d="M 32 48 C 44 36 62 38 66 52 C 70 64 56 76 42 74 C 28 72 24 56 32 48 Z"
          fill={yellowMelon}
        />
        <circle cx={22} cy={42} r={8} fill={berryFill} />
        <path
          d="M 18 34 L 22 38 L 26 34 L 24 31 L 20 31 Z"
          fill={greenLeaf}
        />
        <path
          d="M 76 44 C 82 36 92 36 94 44 C 88 50 78 50 76 44 Z"
          fill={greenLeaf}
        />
        <ellipse
          cx={26}
          cy={86}
          rx={10}
          ry={14}
          transform="rotate(24 26 86)"
          fill={greenLeaf}
        />
        <ellipse
          cx={26}
          cy={86}
          rx={6.5}
          ry={10}
          transform="rotate(24 26 86)"
          fill={mono ? '#F5F5F5' : '#E3EDBE'}
        />
        <circle cx={25} cy={88} r={4} fill={seedFill} />
      </g>
    </g>
  );
}

/**
 * Hand-Portion Icons (pure vector primitives, normalized around 32x32 origin)
 */
export function TwoHandsIcon({
  x,
  y,
  scale = 1,
  palette,
}: { x: number; y: number; scale?: number } & PaletteProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Left cupped hand */}
      <path
        d="M 14 26 C 8 25 4 20 4 14 L 4 8 C 4 6.5 6.5 6.5 6.5 8 L 6.5 13 L 7.5 6 C 7.5 4.5 10 4.5 10 6 L 10 13 L 11 5.5 C 11 4 13.5 4 13.5 5.5 L 13.5 14 L 14.5 9 C 14.5 7.5 16.5 8 16.5 9.5 L 16.5 23 C 16.5 25 15.5 26 14 26 Z"
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.9}
        strokeLinejoin="round"
      />
      {/* Right cupped hand */}
      <path
        d="M 19 26 C 25 25 29 20 29 14 L 29 8 C 29 6.5 26.5 6.5 26.5 8 L 26.5 13 L 25.5 6 C 25.5 4.5 23 4.5 23 6 L 23 13 L 22 5.5 C 22 4 19.5 4 19.5 5.5 L 19.5 14 L 18.5 9 C 18.5 7.5 16.5 8 16.5 9.5 L 16.5 23 C 16.5 25 17.5 26 19 26 Z"
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.9}
        strokeLinejoin="round"
      />
      {/* Palm crease lines */}
      <path
        d="M 8 18 C 10 17 12.5 17.5 14 19 M 25 18 C 23 17 20.5 17.5 19 19"
        fill="none"
        stroke={palette.handSkinStroke}
        strokeWidth={0.65}
        strokeLinecap="round"
      />
    </g>
  );
}

export function CuppedHandIcon({
  x,
  y,
  scale = 1,
  palette,
}: { x: number; y: number; scale?: number } & PaletteProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M 3 12 C 8 14 14 15 21 15 C 26 15 31 12 36 10 C 37.5 9.5 38.5 11.2 37 12.2 C 33 14.5 28 18 22 18.5 C 14 19 8 18 3 15.5 Z"
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.95}
        strokeLinejoin="round"
      />
      <path
        d="M 10 14.2 C 15 15.4 22 15.6 28 13.5"
        fill="none"
        stroke={palette.handSkinStroke}
        strokeWidth={0.65}
        strokeLinecap="round"
      />
    </g>
  );
}

export function OpenPalmIcon({
  x,
  y,
  scale = 1,
  palette,
}: { x: number; y: number; scale?: number } & PaletteProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M 10 27 L 10 22 C 7.5 20 6 17 6 14 L 5 11 C 4.5 9.5 6.8 9 7.5 10.5 L 9.5 14 L 9.5 6.5 C 9.5 5 12 5 12 6.5 L 12 13 L 13 4.5 C 13 3 15.5 3 15.5 4.5 L 15.5 13 L 16.5 5 C 16.5 3.5 19 3.5 19 5 L 19 13.5 L 20 7.5 C 20 6 22.3 6.2 22.3 7.7 L 22 18 C 22 21.5 20 24 18.5 25 L 18.5 27 Z"
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.9}
        strokeLinejoin="round"
      />
      <path
        d="M 11.5 17.5 C 14 16.5 17 16.8 19.2 18"
        fill="none"
        stroke={palette.handSkinStroke}
        strokeWidth={0.65}
        strokeLinecap="round"
      />
    </g>
  );
}

export function BeverageCupIcon({
  x,
  y,
  scale = 1,
  palette,
}: { x: number; y: number; scale?: number } & PaletteProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Mug handle */}
      <path
        d="M 21 9 C 26 9 26.5 18 21 18"
        fill="none"
        stroke={palette.cupStroke}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Mug body */}
      <path
        d="M 5 7 L 21 7 L 20 21 C 19.8 22.8 18.4 24 16.6 24 L 9.4 24 C 7.6 24 6.2 22.8 6 21 Z"
        fill={palette.cupFill}
        stroke={palette.cupStroke}
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      {/* Rim ellipse */}
      <ellipse
        cx={13}
        cy={7}
        rx={8}
        ry={2.1}
        fill={palette.isMonochrome ? '#FFFFFF' : '#7BC4DD'}
        stroke={palette.cupStroke}
        strokeWidth={0.95}
      />
    </g>
  );
}

export function FatDropBadge({
  x,
  y,
  label,
  palette,
}: {
  x: number;
  y: number;
  label: string;
} & PaletteProps) {
  const shortText = (label || 'FAT').trim().slice(0, 6).toUpperCase();
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d="M 12 1 C 12 1 22 12 22 18.5 C 22 24 17.5 28 12 28 C 6.5 28 2 24 2 18.5 C 2 12 12 1 12 1 Z"
        fill={palette.fatDropFill}
        stroke={palette.isMonochrome ? '#111111' : 'none'}
        strokeWidth={palette.isMonochrome ? 0.8 : 0}
      />
      <text
        x={12}
        y={20.2}
        fill={palette.fatDropText}
        fontFamily={palette.bodyFont}
        fontSize={shortText.length > 4 ? 5.2 : 6.2}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {shortText}
      </text>
    </g>
  );
}

export function FistIcon({
  x,
  y,
  scale = 1,
  palette,
}: { x: number; y: number; scale?: number } & PaletteProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Wrist */}
      <path
        d="M 10 21 L 10 28 L 21 28 L 21 21"
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.95}
        strokeLinejoin="round"
      />
      {/* Closed fist block */}
      <rect
        x={6}
        y={6}
        width={19}
        height={16}
        rx={5.5}
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.95}
      />
      {/* Curled fingers */}
      <line x1={11} y1={6.5} x2={11} y2={13.5} stroke={palette.handSkinStroke} strokeWidth={0.85} />
      <line x1={15.5} y1={6.5} x2={15.5} y2={13.5} stroke={palette.handSkinStroke} strokeWidth={0.85} />
      <line x1={20} y1={6.5} x2={20} y2={13.5} stroke={palette.handSkinStroke} strokeWidth={0.85} />
      {/* Folded thumb across lower knuckles */}
      <path
        d="M 7.5 14.5 C 10.5 13 15.5 13.2 18.5 15.2 C 19.5 16 18.8 18.2 17 18.2 L 10.5 18.2"
        fill={palette.handSkinFill}
        stroke={palette.handSkinStroke}
        strokeWidth={0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/**
 * Central 9-inch Diabetes Plate Diagram with pure-SVG food illustrations,
 * holding hand outline, curved callout arrows, and proportion labels.
 */
export function CenterPlateDiagram({
  cx,
  cy,
  radius,
  showPercentages,
  palette,
}: {
  cx: number;
  cy: number;
  radius: number;
  showPercentages: boolean;
  palette: PlatePosterPalette;
}) {
  const mono = palette.isMonochrome;
  const scale = radius / 70; // Normalized design space uses R = 70
  const strokeCol = mono ? '#222222' : '#2C2623';

  // Color helpers that cleanly switch to low-ink grayscale in Ink Saver mode
  const c = {
    leafGreen: mono ? '#E5E5E5' : '#6AA84F',
    darkGreen: mono ? '#CCCCCC' : '#3E702B',
    lightGreen: mono ? '#F3F3F3' : '#A8D07E',
    redPepper: mono ? '#D8D8D8' : '#D9483B',
    yellowPepper: mono ? '#EFEFEF' : '#F2C14E',
    eggplant: mono ? '#BDBDBD' : '#6A3F7A',
    mushroom: mono ? '#F0F0F0' : '#E7DCD0',
    salmon: mono ? '#D4D4D4' : '#F0835A',
    chicken: mono ? '#EFEFEF' : '#E6C2B5',
    shrimp: mono ? '#DFDFDF' : '#E87A5D',
    fishBlue: mono ? '#CCCCCC' : '#7D98A8',
    eggYolk: mono ? '#BDBDBD' : '#F4B942',
    bread: mono ? '#E6E6E6' : '#D8A267',
    breadCrust: mono ? '#555555' : '#8C5828',
    grain: mono ? '#D0D0D0' : '#D6A44B',
    oats: mono ? '#F2F2F2' : '#EAD9BE',
    berry: mono ? '#666666' : '#584B78',
  };

  return (
    <g>
      {/* Scaled Plate Core centered at (cx, cy) */}
      <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
        {/* Outer plate rim */}
        <circle
          cx={0}
          cy={0}
          r={70}
          fill={palette.plateFill}
          stroke={palette.plateRimStroke}
          strokeWidth={2.2}
        />
        {/* Inner plate rim */}
        <circle
          cx={0}
          cy={0}
          r={63.5}
          fill={palette.plateFill}
          stroke={palette.plateRimStroke}
          strokeWidth={1.1}
        />

        {/* Plate 50 / 25 / 25 Section Dividers */}
        <line
          x1={0}
          y1={-63.5}
          x2={0}
          y2={63.5}
          stroke={palette.plateDivider}
          strokeWidth={1.15}
        />
        <line
          x1={0}
          y1={0}
          x2={63.5}
          y2={0}
          stroke={palette.plateDivider}
          strokeWidth={1.15}
        />

        {/* ============================================================
            LEFT HALF (50%): NON-STARCHY VEGETABLES
            ============================================================ */}
        {/* Leafy greens / spinach at top-left */}
        <g transform="translate(-26, -42)">
          <ellipse cx={-4} cy={0} rx={8} ry={5} transform="rotate(-30 -4 0)" fill={c.leafGreen} stroke={strokeCol} strokeWidth={0.65} />
          <ellipse cx={6} cy={-3} rx={7} ry={4.5} transform="rotate(20 6 -3)" fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.65} />
          <ellipse cx={3} cy={5} rx={7} ry={4.5} transform="rotate(-10 3 5)" fill={c.lightGreen} stroke={strokeCol} strokeWidth={0.65} />
        </g>

        {/* Cauliflower / cucumber ring at upper-left edge */}
        <g transform="translate(-49, -24)">
          <circle cx={0} cy={0} r={9.5} fill={c.lightGreen} stroke={strokeCol} strokeWidth={0.75} />
          <circle cx={0} cy={0} r={7} fill="#FFFFFF" stroke={strokeCol} strokeWidth={0.5} />
          <circle cx={-2} cy={-2} r={1} fill={c.darkGreen} />
          <circle cx={2.5} cy={-1} r={1} fill={c.darkGreen} />
          <circle cx={0} cy={2.5} r={1} fill={c.darkGreen} />
        </g>

        {/* Broccoli floret */}
        <g transform="translate(-28, -22)">
          <path d="M -2 4 L 2 4 L 3.5 13 L -3.5 13 Z" fill={c.lightGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={-5} cy={1} r={4.8} fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={0} cy={-2} r={5.4} fill={c.leafGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={5} cy={1} r={4.8} fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.65} />
        </g>

        {/* Cabbage half */}
        <g transform="translate(-11, -14)">
          <circle cx={0} cy={0} r={8} fill={c.lightGreen} stroke={strokeCol} strokeWidth={0.7} />
          <path d="M -4 -3 C -1 -5 3 -4 4 0 C 5 4 0 5 -3 3" fill="none" stroke={c.darkGreen} strokeWidth={0.9} />
        </g>

        {/* Asparagus spears on far left */}
        <g transform="translate(-52, 4)">
          <rect x={-3} y={-10} width={2.4} height={20} rx={1} fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.5} />
          <rect x={0.5} y={-12} width={2.4} height={22} rx={1} fill={c.leafGreen} stroke={strokeCol} strokeWidth={0.5} />
          <rect x={4} y={-9} width={2.4} height={19} rx={1} fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.5} />
        </g>

        {/* Red & Yellow Bell Peppers */}
        <g transform="translate(-34, 4)">
          <rect x={-7} y={-5} width={10} height={13} rx={4.5} fill={c.redPepper} stroke={strokeCol} strokeWidth={0.7} />
          <rect x={1} y={-3} width={10} height={12} rx={4.5} fill={c.yellowPepper} stroke={strokeCol} strokeWidth={0.7} />
          <path d="M -2 -5 L -1 -9 M 6 -3 L 7 -7" stroke={c.darkGreen} strokeWidth={1.3} strokeLinecap="round" />
        </g>

        {/* Eggplant */}
        <g transform="translate(-14, 11) rotate(28)">
          <path
            d="M 0 -10 C 4.5 -10 7.5 -2 6.5 6 C 5.5 11 -5.5 11 -6.5 6 C -7.5 -2 -4.5 -10 0 -10 Z"
            fill={c.eggplant}
            stroke={strokeCol}
            strokeWidth={0.7}
          />
          <path d="M -4 -8 L 0 -13 L 4 -8 L 0 -6 Z" fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.55} />
        </g>

        {/* Lettuce cluster lower-left */}
        <g transform="translate(-38, 28)">
          <circle cx={-5} cy={2} r={6.5} fill={c.leafGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={4} cy={0} r={7.2} fill={c.lightGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={0} cy={5} r={6} fill={c.leafGreen} stroke={strokeCol} strokeWidth={0.65} />
        </g>

        {/* Zucchini & Cucumber */}
        <g transform="translate(-14, 34)">
          <rect x={-4} y={-6} width={7} height={17} rx={3.5} transform="rotate(-22)" fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={5} cy={6} r={4.5} fill={c.lightGreen} stroke={strokeCol} strokeWidth={0.65} />
          <circle cx={5} cy={6} r={2.2} fill="#FFFFFF" />
        </g>

        {/* Mushroom & Leaf bottom-left */}
        <g transform="translate(-26, 48)">
          <path d="M -9 0 C -9 -6 1 -6 1 0 Z" fill={c.mushroom} stroke={strokeCol} strokeWidth={0.7} />
          <rect x={-5.5} y={0} width={3} height={5} rx={1} fill={c.mushroom} stroke={strokeCol} strokeWidth={0.65} />
          <ellipse cx={12} cy={2} rx={9} ry={4.5} transform="rotate(-15 12 2)" fill={c.darkGreen} stroke={strokeCol} strokeWidth={0.65} />
        </g>

        {/* ============================================================
            TOP-RIGHT QUARTER (25%): PROTEIN FOODS
            ============================================================ */}
        {/* Boiled Eggs */}
        <g transform="translate(15, -45)">
          <ellipse cx={-4} cy={0} rx={5.5} ry={7} fill="#FFFFFF" stroke={strokeCol} strokeWidth={0.7} />
          <circle cx={-4} cy={1} r={2.8} fill={c.eggYolk} />
          <ellipse cx={8} cy={1} rx={5.5} ry={6.8} fill="#FFFFFF" stroke={strokeCol} strokeWidth={0.7} />
          <circle cx={8} cy={2} r={2.8} fill={c.eggYolk} />
        </g>

        {/* Salmon Fillet */}
        <g transform="translate(38, -36) rotate(22)">
          <path
            d="M -12 -5 C -4 -10 8 -8 13 -2 C 14 4 6 9 -6 8 C -12 7 -15 0 -12 -5 Z"
            fill={c.salmon}
            stroke={strokeCol}
            strokeWidth={0.7}
          />
          <path
            d="M -6 -6 L -3 6 M 1 -6 L 4 6 M 7 -4 L 9 3"
            stroke="#FFFFFF"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        </g>

        {/* Green Edamame Pod */}
        <g transform="translate(13, -24) rotate(35)">
          <path
            d="M -10 0 C -6 -4 6 -4 10 0 C 6 4 -6 4 -10 0 Z"
            fill={c.leafGreen}
            stroke={strokeCol}
            strokeWidth={0.65}
          />
          <circle cx={-4} cy={0} r={1.8} fill={c.lightGreen} />
          <circle cx={0} cy={0} r={1.9} fill={c.lightGreen} />
          <circle cx={4} cy={0} r={1.8} fill={c.lightGreen} />
        </g>

        {/* Chicken / Lean Meat Cut */}
        <g transform="translate(44, -14)">
          <path
            d="M -10 -4 C -6 -8 6 -7 10 -2 C 12 3 6 8 -4 7 C -10 6 -12 0 -10 -4 Z"
            fill={c.chicken}
            stroke={strokeCol}
            strokeWidth={0.7}
          />
        </g>

        {/* Shrimp / Tofu */}
        <g transform="translate(26, -15)">
          <path
            d="M -5 -4 C 2 -6 7 -1 5 4 C 3 7 -2 6 -2 3 C 1 2 1 -1 -3 -1 Z"
            fill={c.shrimp}
            stroke={strokeCol}
            strokeWidth={0.65}
          />
        </g>

        {/* Sardines / Fish */}
        <g transform="translate(16, -7) rotate(-18)">
          <path d="M -9 0 C -4 -3.5 4 -3.5 9 0 C 4 3.5 -4 3.5 -9 0 Z" fill={c.fishBlue} stroke={strokeCol} strokeWidth={0.65} />
          <path d="M 9 0 L 13 -3 L 13 3 Z" fill={c.fishBlue} stroke={strokeCol} strokeWidth={0.6} />
        </g>

        {/* ============================================================
            BOTTOM-RIGHT QUARTER (25%): CARBOHYDRATE FOOD
            ============================================================ */}
        {/* Whole Grain Bread Slice */}
        <g transform="translate(16, 20)">
          <path
            d="M -9 -6 C -11 -11 11 -11 9 -6 L 8 9 L -8 9 Z"
            fill={c.bread}
            stroke={c.breadCrust}
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
          <circle cx={-3} cy={-1} r={0.9} fill={c.breadCrust} />
          <circle cx={2} cy={2} r={0.9} fill={c.breadCrust} />
          <circle cx={-1} cy={5} r={0.8} fill={c.breadCrust} />
        </g>

        {/* Quinoa / Oats Mound */}
        <g transform="translate(16, 44)">
          <ellipse cx={0} cy={0} rx={11} ry={6.5} fill={c.oats} stroke={strokeCol} strokeWidth={0.7} />
          <circle cx={-4} cy={-1} r={1} fill={c.breadCrust} />
          <circle cx={1} cy={-2} r={1} fill={c.breadCrust} />
          <circle cx={4} cy={1} r={1} fill={c.breadCrust} />
          <circle cx={-1} cy={2} r={1} fill={c.breadCrust} />
        </g>

        {/* Wheat / Grain Stalks */}
        <g transform="translate(36, 18) rotate(24)">
          <line x1={0} y1={-12} x2={0} y2={12} stroke={c.breadCrust} strokeWidth={1} />
          <ellipse cx={-3} cy={-6} rx={2.8} ry={1.6} transform="rotate(-35 -3 -6)" fill={c.grain} stroke={strokeCol} strokeWidth={0.5} />
          <ellipse cx={3} cy={-4} rx={2.8} ry={1.6} transform="rotate(35 3 -4)" fill={c.grain} stroke={strokeCol} strokeWidth={0.5} />
          <ellipse cx={-3} cy={0} rx={2.8} ry={1.6} transform="rotate(-35 -3 0)" fill={c.grain} stroke={strokeCol} strokeWidth={0.5} />
          <ellipse cx={3} cy={2} rx={2.8} ry={1.6} transform="rotate(35 3 2)" fill={c.grain} stroke={strokeCol} strokeWidth={0.5} />
        </g>

        {/* Small Whole Grain Roll / Berries */}
        <g transform="translate(49, 21)">
          <ellipse cx={0} cy={0} rx={8} ry={5.5} fill={c.bread} stroke={c.breadCrust} strokeWidth={0.9} />
          <path d="M -3 -3 L -1 2 M 1 -3 L 3 2" stroke={c.breadCrust} strokeWidth={0.8} strokeLinecap="round" />
        </g>
        <g transform="translate(36, 41)">
          <circle cx={-3} cy={0} r={2.3} fill={c.berry} />
          <circle cx={2} cy={-2} r={2.3} fill={c.berry} />
          <circle cx={4} cy={2.4} r={2.2} fill={c.berry} />
          <circle cx={-1} cy={3.8} r={2.2} fill={c.berry} />
        </g>

        {/* ============================================================
            CURVED CALLOUT ARROWS & SECTION LABELS
            ============================================================ */}
        {/* Arrow: Protein Foods (top-right) */}
        <path
          d="M 60 -66 C 54 -72 44 -74 36 -70"
          fill="none"
          stroke={palette.plateArrowProtein}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <path
          d="M 41 -73 L 35 -69.5 L 40 -66"
          fill="none"
          stroke={palette.plateArrowProtein}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x={65}
          y={-58}
          fill={palette.plateProteinLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.8}
          fontWeight={700}
          letterSpacing={0.3}
          textAnchor="start"
        >
          PROTEIN
        </text>
        <text
          x={65}
          y={-48}
          fill={palette.plateProteinLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.8}
          fontWeight={700}
          letterSpacing={0.3}
          textAnchor="start"
        >
          FOODS
        </text>
        {showPercentages ? (
          <text
            x={65}
            y={-38}
            fill={palette.mutedText}
            fontFamily={palette.bodyFont}
            fontSize={7.2}
            fontWeight={700}
            textAnchor="start"
          >
            25% OF PLATE
          </text>
        ) : null}

        {/* Arrow: Non-Starchy Vegetables (lower-left) */}
        <path
          d="M -78 44 C -84 36 -82 26 -72 22"
          fill="none"
          stroke={palette.plateArrowVeg}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <path
          d="M -77 20 L -71 21.8 L -74.5 27"
          fill="none"
          stroke={palette.plateArrowVeg}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x={-106}
          y={58}
          fill={palette.plateVegLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.2}
          fontWeight={700}
          letterSpacing={0.2}
          textAnchor="start"
        >
          NON-
        </text>
        <text
          x={-106}
          y={68}
          fill={palette.plateVegLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.2}
          fontWeight={700}
          letterSpacing={0.2}
          textAnchor="start"
        >
          STARCHY
        </text>
        <text
          x={-106}
          y={78}
          fill={palette.plateVegLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.2}
          fontWeight={700}
          letterSpacing={0.2}
          textAnchor="start"
        >
          VEGETABLES
        </text>
        {showPercentages ? (
          <text
            x={-106}
            y={88}
            fill={palette.mutedText}
            fontFamily={palette.bodyFont}
            fontSize={7.2}
            fontWeight={700}
            textAnchor="start"
          >
            50% OF PLATE
          </text>
        ) : null}

        {/* Arrow: Carbohydrate Food (bottom-right) */}
        <path
          d="M 28 89 C 34 83 36 77 33 70"
          fill="none"
          stroke={palette.plateArrowCarb}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <path
          d="M 29.8 74.8 L 32.8 69.5 L 36.8 73.5"
          fill="none"
          stroke={palette.plateArrowCarb}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x={24}
          y={100}
          fill={palette.plateCarbLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.6}
          fontWeight={700}
          letterSpacing={0.25}
          textAnchor="middle"
        >
          CARBOHYDRATE
        </text>
        <text
          x={24}
          y={110.5}
          fill={palette.plateCarbLabel}
          fontFamily={palette.cardTitleFont}
          fontSize={8.6}
          fontWeight={700}
          letterSpacing={0.25}
          textAnchor="middle"
        >
          FOOD{showPercentages ? ' · 25%' : ''}
        </text>
      </g>
    </g>
  );
}
