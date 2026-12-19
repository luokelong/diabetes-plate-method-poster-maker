import type { PaperSize, ThemeId, ThemeOption } from '../types/print';

export type CategoryId =
  | 'nonStarchyVeg'
  | 'plantProtein'
  | 'animalProtein'
  | 'beverages'
  | 'healthyFats'
  | 'fruits'
  | 'complexCarbs'
  | 'cerealsBreads';

export type DietPresetId =
  | 'classic'
  | 'plant-forward'
  | 'low-carb'
  | 'mediterranean'
  | 'custom';

export interface SimpleCategoryData {
  title: string;
  portionLabel: string;
  items: string[];
}

export interface SubheadedCategoryData {
  title: string;
  subheading: string;
  portionLabel: string;
  items: string[];
}

export interface DualCategoryData {
  primarySubheading: string;
  primaryPortionLabel: string;
  primaryItems: string[];
  secondarySubheading: string;
  secondaryPortionLabel: string;
  secondaryItems: string[];
}

export interface PosterCategories {
  nonStarchyVeg: SimpleCategoryData;
  plantProtein: SimpleCategoryData;
  animalProtein: SimpleCategoryData;
  beverages: SimpleCategoryData;
  healthyFats: SimpleCategoryData;
  fruits: SimpleCategoryData;
  complexCarbs: SubheadedCategoryData;
  cerealsBreads: DualCategoryData;
}

export interface PosterFormState extends Record<string, unknown> {
  title: string;
  subtitle: string;
  footerNote: string;
  activePresetId: DietPresetId;
  showPortionIcons: boolean;
  showPlatePercentages: boolean;
  showCornerBotanicals: boolean;
  categories: PosterCategories;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export interface CategoryMeta {
  id: CategoryId;
  shortLabel: string;
  helperText: string;
  recommendedMax: number;
}

export const CATEGORY_META_LIST: CategoryMeta[] = [
  {
    id: 'nonStarchyVeg',
    shortLabel: 'Non-Starchy Veg',
    helperText: '50% of plate · Automatically splits into 2 balanced columns',
    recommendedMax: 16,
  },
  {
    id: 'plantProtein',
    shortLabel: 'Plant Protein',
    helperText: '25% of plate · Supports protein notes in parentheses',
    recommendedMax: 8,
  },
  {
    id: 'animalProtein',
    shortLabel: 'Animal Protein',
    helperText: '25% of plate · Automatically splits into 2 balanced columns',
    recommendedMax: 16,
  },
  {
    id: 'beverages',
    shortLabel: 'Beverages',
    helperText: 'Zero- or low-calorie drinks paired alongside the plate',
    recommendedMax: 12,
  },
  {
    id: 'healthyFats',
    shortLabel: 'Healthy Fats',
    helperText: 'Heart-healthy fats in mindful accent portions',
    recommendedMax: 8,
  },
  {
    id: 'fruits',
    shortLabel: 'Fruits',
    helperText: 'Lower-glycemic whole fruits in fist-sized portions',
    recommendedMax: 10,
  },
  {
    id: 'complexCarbs',
    shortLabel: 'Complex Carbs',
    helperText: 'High-fiber whole grains with a customizable subheading',
    recommendedMax: 7,
  },
  {
    id: 'cerealsBreads',
    shortLabel: 'Cereals & Breads',
    helperText: 'Dual sub-lists for low-glycemic cereals and whole grain breads',
    recommendedMax: 6,
  },
];

export interface DietPresetDefinition {
  id: Exclude<DietPresetId, 'custom'>;
  name: string;
  summary: string;
  categories: PosterCategories;
}

export const CLASSIC_CATEGORIES: PosterCategories = {
  nonStarchyVeg: {
    title: 'Non-Starchy Vegetables',
    portionLabel: 'Two Hands Full',
    items: [
      'Spinach',
      'Kale',
      'Arugula',
      'Lettuce',
      'Broccoli',
      'Cauliflower',
      'Cabbage',
      'Brussels sprouts',
      'Zucchini',
      'Bell peppers',
      'Cucumbers',
      'Asparagus',
      'Mushrooms',
      'Eggplant',
    ],
  },
  plantProtein: {
    title: 'Plant Protein',
    portionLabel: 'Cupped Hand',
    items: [
      'Lentils (18g protein per cup, cooked)',
      'Chickpeas (15g per cup, cooked)',
      'Quinoa (8g per cup, cooked)',
      'Tofu (10g per 1/2 cup)',
      'Tempeh (20g per 1/2 cup)',
      'Edamame (17g per cup)',
      'Green Peas',
    ],
  },
  animalProtein: {
    title: 'Animal Protein',
    portionLabel: 'Palm Size',
    items: [
      'Chicken breast',
      'Turkey',
      'Lean beef',
      'Pork loin',
      'Salmon',
      'Tuna',
      'Sardines',
      'Mackerel',
      'Whole eggs',
      'Greek yogurt',
      'Cottage cheese',
      'Hard cheeses',
      'Shrimp',
      'Crab',
      'Lobster',
    ],
  },
  beverages: {
    title: 'Beverages',
    portionLabel: '1 Cup',
    items: [
      'Plain filtered water',
      'Green tea',
      'Black tea',
      'Herbal teas',
      'Matcha tea',
      'Sparkling water',
      'Infused water (with lemon, lime, cucumber, or berries)',
      'Unsweetened coffee',
      'Cold brew',
      'Espresso shots',
      'Electrolyte-enhanced water',
    ],
  },
  healthyFats: {
    title: 'Healthy Fats',
    portionLabel: 'FAT',
    items: [
      'Avocados',
      'Fatty Fish (Salmon, Sardines, Mackerel)',
      'Nuts (Almonds, Pecans, Walnuts)',
      'Seeds (Chia seeds, Flaxseeds)',
      'Edamame',
      'Extra Virgin Olive Oil',
    ],
  },
  fruits: {
    title: 'Fruits',
    portionLabel: 'Fist Size',
    items: [
      'Berries',
      'Oranges',
      'Peaches',
      'Apples',
      'Plums',
      'Pears',
      'Grapefruit',
      'Cherries',
    ],
  },
  complexCarbs: {
    title: 'Complex Carbohydrates',
    subheading: 'Whole Grains',
    portionLabel: 'Fist Size',
    items: [
      'Quinoa (Lower in Carbs than Rice)',
      'Chia Seeds & Flaxseeds',
      'Oats (Best in Small Portions)',
      'Buckwheat (Gluten-Free & Fiber-Rich)',
      'Barley (Higher Fiber, Lower Glycemic Index)',
    ],
  },
  cerealsBreads: {
    primarySubheading: 'Cereals',
    primaryPortionLabel: 'Fist Size',
    primaryItems: [
      'Chia Seed Pudding',
      'Flaxseed Meal Porridge',
      'Hemp Heart Cereal',
      'Unsweetened Coconut Flakes',
      'Nut & Seed Granola',
    ],
    secondarySubheading: 'Whole Grain Breads',
    secondaryPortionLabel: 'Fist Size',
    secondaryItems: [
      'Flaxseed Bread (High in Fiber & Omega-3s)',
      'Almond Flour Bread',
      'Psyllium Husk Bread',
      'Chia & Flaxseed Bread',
      'Coconut Flour Bread (Light & Low in Carbs)',
    ],
  },
};

export const DIET_PRESETS: DietPresetDefinition[] = [
  {
    id: 'classic',
    name: 'Classic Plate',
    summary: 'Balanced 50/25/25 reference poster',
    categories: CLASSIC_CATEGORIES,
  },
  {
    id: 'plant-forward',
    name: 'Plant-Forward',
    summary: 'Legumes, tofu, greens & light dairy',
    categories: {
      nonStarchyVeg: {
        title: 'Non-Starchy Vegetables',
        portionLabel: 'Two Hands Full',
        items: [
          'Baby spinach',
          'Lacinato kale',
          'Bok choy',
          'Romaine lettuce',
          'Broccoli florets',
          'Cauliflower',
          'Red cabbage',
          'Brussels sprouts',
          'Zucchini',
          'Bell peppers',
          'Cucumber',
          'Asparagus',
          'Shiitake mushrooms',
          'Green beans',
        ],
      },
      plantProtein: {
        title: 'Plant Protein',
        portionLabel: 'Cupped Hand',
        items: [
          'Black lentils (18g protein per cup)',
          'Chickpeas (15g per cup, cooked)',
          'Firm tofu (10g per 1/2 cup)',
          'Organic tempeh (20g per 1/2 cup)',
          'Shelled edamame (17g per cup)',
          'Black beans (15g per cup)',
          'Hemp hearts (10g per 3 tbsp)',
        ],
      },
      animalProtein: {
        title: 'Plant & Light Dairy',
        portionLabel: 'Palm Size',
        items: [
          'Seitan',
          'Lupini beans',
          'Pea protein crumbles',
          'Nutritional yeast',
          'Soy curls',
          'Plain soy yogurt',
          'Greek yogurt (optional)',
          'Cottage cheese (optional)',
          'Pasture eggs (optional)',
          'Pumpkin seeds',
          'Sprouted tofu',
          'White beans',
        ],
      },
      beverages: {
        title: 'Beverages',
        portionLabel: '1 Cup',
        items: [
          'Plain filtered water',
          'Green tea',
          'Hibiscus herbal tea',
          'Peppermint tea',
          'Matcha green tea',
          'Sparkling mineral water',
          'Infused water (cucumber, mint, lemon)',
          'Black coffee',
          'Unsweetened soy milk',
          'Unsweetened almond milk',
          'Electrolyte water (zero sugar)',
        ],
      },
      healthyFats: {
        title: 'Healthy Fats',
        portionLabel: 'FAT',
        items: [
          'Avocados',
          'Extra Virgin Olive Oil',
          'Walnuts & Almonds',
          'Chia & Ground Flaxseeds',
          'Tahini (Sesame Paste)',
          'Olives (Kalamata, Green)',
        ],
      },
      fruits: {
        title: 'Fruits',
        portionLabel: 'Fist Size',
        items: [
          'Blueberries',
          'Raspberries',
          'Strawberries',
          'Blackberries',
          'Green apples',
          'Pears',
          'Peaches',
          'Tart cherries',
        ],
      },
      complexCarbs: {
        title: 'Complex Carbohydrates',
        subheading: 'Whole Grains',
        portionLabel: 'Fist Size',
        items: [
          'Tri-Color Quinoa (Complete Plant Protein)',
          'Steel-Cut Oats (High Soluble Fiber)',
          'Farro (Chewy, Slow-Digesting Grain)',
          'Buckwheat Groats (Gluten-Free)',
          'Hulled Barley (Low Glycemic Index)',
        ],
      },
      cerealsBreads: {
        primarySubheading: 'Cereals',
        primaryPortionLabel: 'Fist Size',
        primaryItems: [
          'Chia Berry Pudding',
          'Flax & Hemp Porridge',
          'Unsweetened Bran Flakes',
          'Savory Buckwheat Bowl',
          'Low-Sugar Seed Granola',
        ],
        secondarySubheading: 'Whole Grain Breads',
        secondaryPortionLabel: 'Fist Size',
        secondaryItems: [
          'Sprouted Whole Grain Bread',
          'Flaxseed & Chia Loaf',
          '100% Stone-Ground Rye Bread',
          'Whole Wheat Sourdough',
          'Seeded Oat Fiber Bread',
        ],
      },
    },
  },
  {
    id: 'low-carb',
    name: 'Low-Carb Focus',
    summary: 'Extra greens, lean protein & lower-GI picks',
    categories: {
      nonStarchyVeg: {
        title: 'Non-Starchy Vegetables',
        portionLabel: 'Two Hands Full',
        items: [
          'Spinach',
          'Arugula',
          'Kale',
          'Romaine',
          'Broccoli',
          'Cauliflower rice',
          'Green cabbage',
          'Celery',
          'Zucchini noodles',
          'Cucumbers',
          'Asparagus',
          'Radishes',
          'Mushrooms',
          'Bell peppers',
        ],
      },
      plantProtein: {
        title: 'Plant Protein',
        portionLabel: 'Cupped Hand',
        items: [
          'Extra-firm tofu (2g net carbs)',
          'Tempeh (3g net carbs per 3 oz)',
          'Edamame (4g net carbs per 1/2 cup)',
          'Lupini beans (High fiber, low carb)',
          'Hemp hearts (10g protein per 3 tbsp)',
          'Pumpkin seeds (9g protein per oz)',
          'Unsweetened peanut butter',
        ],
      },
      animalProtein: {
        title: 'Animal Protein',
        portionLabel: 'Palm Size',
        items: [
          'Chicken breast',
          'Turkey breast',
          'Sirloin beef',
          'Pork tenderloin',
          'Wild salmon',
          'Cod & halibut',
          'Sardines',
          'Tuna',
          'Whole eggs',
          'Plain Greek yogurt',
          'Cottage cheese',
          'Aged cheddar',
          'Shrimp',
          'Scallops',
        ],
      },
      beverages: {
        title: 'Beverages',
        portionLabel: '1 Cup',
        items: [
          'Filtered still water',
          'Sparkling water (unsweetened)',
          'Green tea',
          'Oolong & black tea',
          'Chamomile herbal tea',
          'Black coffee',
          'Cold brew coffee',
          'Infused water (lemon & mint)',
          'Bone broth',
          'Sugar-free electrolyte water',
        ],
      },
      healthyFats: {
        title: 'Healthy Fats',
        portionLabel: 'FAT',
        items: [
          'Avocados & Avocado Oil',
          'Wild Fatty Fish (Salmon, Mackerel)',
          'Almonds, Pecans & Macadamias',
          'Chia, Flax & Pumpkin Seeds',
          'Extra Virgin Olive Oil',
          'Olives',
        ],
      },
      fruits: {
        title: 'Low-Sugar Fruits',
        portionLabel: '1/2 Fist',
        items: [
          'Blackberries',
          'Raspberries',
          'Strawberries',
          'Blueberries (1/2 cup)',
          'Avocado',
          'Lemon & Lime',
          'Grapefruit (1/2 small)',
          'Kiwi (1 small)',
        ],
      },
      complexCarbs: {
        title: 'Smart Carbohydrates',
        subheading: 'High-Fiber Portions',
        portionLabel: '1/2 Fist',
        items: [
          'Chia Seeds (10g fiber per oz)',
          'Ground Flaxseeds (Ultra-Low Net Carbs)',
          'Quinoa (1/3 cup cooked portion)',
          'Lentils (1/3 cup cooked portion)',
          'Barley (Small fiber-rich side)',
        ],
      },
      cerealsBreads: {
        primarySubheading: 'Low-Carb Cereals',
        primaryPortionLabel: '1/2 Fist',
        primaryItems: [
          'Chia Seed Pudding',
          'Flax & Coconut Hot Cereal',
          'Hemp Heart Porridge',
          'Toasted Nut & Seed Clusters',
          'Unsweetened Coconut Flakes',
        ],
        secondarySubheading: 'Low-Carb Breads',
        secondaryPortionLabel: '1 Slice',
        secondaryItems: [
          'Almond Flour Bread',
          'Flaxseed & Psyllium Loaf',
          'Coconut Flour Bread',
          'Seeded Cloud Bread',
          'Whole-Flax Tortilla Wraps',
        ],
      },
    },
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean',
    summary: 'Olive oil, fatty fish, legumes & herbs',
    categories: {
      nonStarchyVeg: {
        title: 'Non-Starchy Vegetables',
        portionLabel: 'Two Hands Full',
        items: [
          'Spinach',
          'Arugula',
          'Tomatoes',
          'Cucumbers',
          'Eggplant',
          'Zucchini',
          'Artichoke hearts',
          'Fennel bulb',
          'Broccoli',
          'Bell peppers',
          'Red onion',
          'Asparagus',
          'Green beans',
          'Mushrooms',
        ],
      },
      plantProtein: {
        title: 'Plant Protein',
        portionLabel: 'Cupped Hand',
        items: [
          'Chickpeas (15g protein per cup)',
          'Red & Brown Lentils (18g per cup)',
          'Cannellini Beans (15g per cup)',
          'Fava Beans (13g per cup)',
          'Split Peas (16g per cup)',
          'Hummus (Chickpea & Tahini)',
          'Edamame (17g per cup)',
        ],
      },
      animalProtein: {
        title: 'Seafood & Lean Protein',
        portionLabel: 'Palm Size',
        items: [
          'Wild salmon',
          'Sardines',
          'Mackerel',
          'Sea bass & trout',
          'Shrimp & mussels',
          'Calamari',
          'Skinless chicken',
          'Turkey breast',
          'Whole eggs',
          'Plain Greek yogurt',
          'Feta cheese (modest)',
          'Part-skim ricotta',
        ],
      },
      beverages: {
        title: 'Beverages',
        portionLabel: '1 Cup',
        items: [
          'Plain filtered water',
          'Sparkling water with lemon',
          'Greek mountain herbal tea',
          'Green tea',
          'Mint & chamomile tea',
          'Infused water (citrus & rosemary)',
          'Black coffee or espresso',
          'Unsweetened iced tea',
          'Electrolyte mineral water',
        ],
      },
      healthyFats: {
        title: 'Healthy Fats',
        portionLabel: 'FAT',
        items: [
          'Extra Virgin Olive Oil',
          'Olives (Kalamata, Castelvetrano)',
          'Avocados',
          'Fatty Fish (Salmon, Sardines)',
          'Nuts (Walnuts, Pistachios, Almonds)',
          'Seeds (Sesame, Chia, Flax)',
        ],
      },
      fruits: {
        title: 'Fruits',
        portionLabel: 'Fist Size',
        items: [
          'Mixed berries',
          'Oranges & clementines',
          'Peaches & nectarines',
          'Apples',
          'Pears',
          'Plums',
          'Cherries',
          'Pomegranate arils',
        ],
      },
      complexCarbs: {
        title: 'Complex Carbohydrates',
        subheading: 'Ancient & Whole Grains',
        portionLabel: 'Fist Size',
        items: [
          'Farro (Fiber-Rich Ancient Wheat)',
          'Bulgur Wheat (Low Glycemic Index)',
          'Hulled Barley (Heart-Healthy Beta-Glucan)',
          'Quinoa (Protein-Rich Whole Grain)',
          'Steel-Cut Oats (Modest Portion)',
        ],
      },
      cerealsBreads: {
        primarySubheading: 'Cereals',
        primaryPortionLabel: 'Fist Size',
        primaryItems: [
          'Greek Yogurt & Chia Bowl',
          'Warm Barley Porridge',
          'Flax & Walnut Oatmeal',
          'Hemp & Cinnamon Cereal',
          'Olive Oil Seed Granola',
        ],
        secondarySubheading: 'Whole Grain Breads',
        secondaryPortionLabel: '1 Slice',
        secondaryItems: [
          'Whole Grain Sourdough',
          '100% Whole Wheat Pita (1/2)',
          'Seeded Barley Bread',
          'Flax & Olive Oil Flatbread',
          'Sprouted Multi-Grain Loaf',
        ],
      },
    },
  },
];

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp monochrome layout built for everyday low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#6B7280]'],
  },
  {
    id: 'botanical-kitchen',
    name: 'Botanical Kitchen',
    description: 'Fresh white paper, organic corner produce & color-coded cards',
    isPro: true,
    swatchClasses: ['bg-[#C8D9A8]', 'bg-[#7A9A52]', 'bg-[#C87D55]'],
  },
  {
    id: 'warm-boho',
    name: 'Warm Sand Boho',
    description: 'Archival linen background with terracotta, olive & ochre tones',
    isPro: true,
    swatchClasses: ['bg-[#FAF6F0]', 'bg-[#C26D4F]', 'bg-[#5D6F4B]'],
  },
  {
    id: 'clinical-slate',
    name: 'Clinical Slate-Blue',
    description: 'High-contrast medical reference chart with classic serif headings',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#2E7D6F]'],
  },
];

export interface CardColorSet {
  border: string;
  title: string;
  accent: string;
  tint: string;
}

export interface PlatePosterPalette {
  isMonochrome: boolean;
  pageFill: string;
  titleFill: string;
  subtitleFill: string;
  bodyText: string;
  mutedText: string;
  bulletFill: string;
  titleFont: string;
  cardTitleFont: string;
  bodyFont: string;
  plateRimStroke: string;
  plateFill: string;
  plateDivider: string;
  plateHandStroke: string;
  plateHandFill: string;
  plateVegLabel: string;
  plateProteinLabel: string;
  plateCarbLabel: string;
  plateArrowVeg: string;
  plateArrowProtein: string;
  plateArrowCarb: string;
  handSkinFill: string;
  handSkinStroke: string;
  cupFill: string;
  cupStroke: string;
  fatDropFill: string;
  fatDropText: string;
  cornerLeafFill: string;
  cornerCitrusFill: string;
  cornerBerryFill: string;
  cornerSeedFill: string;
  cards: Record<CategoryId, CardColorSet>;
}

export const POSTER_PALETTES: Record<ThemeId, PlatePosterPalette> = {
  'ink-saver': {
    isMonochrome: true,
    pageFill: '#FFFFFF',
    titleFill: '#111111',
    subtitleFill: '#2A2A2A',
    bodyText: '#1A1A1A',
    mutedText: '#555555',
    bulletFill: '#222222',
    titleFont: '"Helvetica", Arial, sans-serif',
    cardTitleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    plateRimStroke: '#1A1A1A',
    plateFill: '#FFFFFF',
    plateDivider: '#333333',
    plateHandStroke: '#1A1A1A',
    plateHandFill: '#FFFFFF',
    plateVegLabel: '#111111',
    plateProteinLabel: '#111111',
    plateCarbLabel: '#111111',
    plateArrowVeg: '#333333',
    plateArrowProtein: '#333333',
    plateArrowCarb: '#333333',
    handSkinFill: '#F2F2F2',
    handSkinStroke: '#2A2A2A',
    cupFill: '#E5E5E5',
    cupStroke: '#222222',
    fatDropFill: '#222222',
    fatDropText: '#FFFFFF',
    cornerLeafFill: '#EFEFEF',
    cornerCitrusFill: '#D8D8D8',
    cornerBerryFill: '#555555',
    cornerSeedFill: '#222222',
    cards: {
      nonStarchyVeg: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      plantProtein: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      animalProtein: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      beverages: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      healthyFats: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      fruits: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      complexCarbs: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
      cerealsBreads: { border: '#222222', title: '#111111', accent: '#333333', tint: '#FFFFFF' },
    },
  },
  'botanical-kitchen': {
    isMonochrome: false,
    pageFill: '#FFFFFF',
    titleFill: '#141414',
    subtitleFill: '#2C2C2C',
    bodyText: '#23201E',
    mutedText: '#665E57',
    bulletFill: '#4A433D',
    titleFont: '"Helvetica", Arial, sans-serif',
    cardTitleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    plateRimStroke: '#231F20',
    plateFill: '#FFFFFF',
    plateDivider: '#66605A',
    plateHandStroke: '#231F20',
    plateHandFill: '#FFFFFF',
    plateVegLabel: '#4A6B33',
    plateProteinLabel: '#8C675E',
    plateCarbLabel: '#8A5A2B',
    plateArrowVeg: '#6E8E46',
    plateArrowProtein: '#B58E85',
    plateArrowCarb: '#A36B36',
    handSkinFill: '#EBC9B8',
    handSkinStroke: '#9A6D5B',
    cupFill: '#2C7DA0',
    cupStroke: '#1D546D',
    fatDropFill: '#E5B23A',
    fatDropText: '#FFFFFF',
    cornerLeafFill: '#C8D9A8',
    cornerCitrusFill: '#F2994A',
    cornerBerryFill: '#D46A6A',
    cornerSeedFill: '#334155',
    cards: {
      nonStarchyVeg: { border: '#758E4F', title: '#536B33', accent: '#758E4F', tint: '#FFFFFF' },
      plantProtein: { border: '#9E6B47', title: '#8C522E', accent: '#9E6B47', tint: '#FFFFFF' },
      animalProtein: { border: '#87573D', title: '#7A462B', accent: '#87573D', tint: '#FFFFFF' },
      beverages: { border: '#B97A42', title: '#A6622A', accent: '#B97A42', tint: '#FFFFFF' },
      healthyFats: { border: '#D9AE59', title: '#C28F2C', accent: '#D9AE59', tint: '#FFFFFF' },
      fruits: { border: '#DFACA6', title: '#C97B74', accent: '#DFACA6', tint: '#FFFFFF' },
      complexCarbs: { border: '#C9B9D4', title: '#8E7AA3', accent: '#C9B9D4', tint: '#FFFFFF' },
      cerealsBreads: { border: '#7B5742', title: '#5E3D2B', accent: '#7B5742', tint: '#FFFFFF' },
    },
  },
  'warm-boho': {
    isMonochrome: false,
    pageFill: '#FAF6F0',
    titleFill: '#362822',
    subtitleFill: '#6B5246',
    bodyText: '#3A2E28',
    mutedText: '#7D685C',
    bulletFill: '#8B5A42',
    titleFont: '"Helvetica", Arial, sans-serif',
    cardTitleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    plateRimStroke: '#3D2E27',
    plateFill: '#FFFDF9',
    plateDivider: '#8D776A',
    plateHandStroke: '#3D2E27',
    plateHandFill: '#FAF6F0',
    plateVegLabel: '#4D613C',
    plateProteinLabel: '#9A543E',
    plateCarbLabel: '#8C6230',
    plateArrowVeg: '#6A7E54',
    plateArrowProtein: '#C26D4F',
    plateArrowCarb: '#B6803A',
    handSkinFill: '#E6C2AD',
    handSkinStroke: '#8F624E',
    cupFill: '#5B818C',
    cupStroke: '#3A5861',
    fatDropFill: '#CE963D',
    fatDropText: '#FFFDF9',
    cornerLeafFill: '#D4DBC2',
    cornerCitrusFill: '#D88354',
    cornerBerryFill: '#BC6659',
    cornerSeedFill: '#4A3933',
    cards: {
      nonStarchyVeg: { border: '#6A7E54', title: '#4D613C', accent: '#6A7E54', tint: '#FFFDF9' },
      plantProtein: { border: '#C26D4F', title: '#9E4E34', accent: '#C26D4F', tint: '#FFFDF9' },
      animalProtein: { border: '#8E5B45', title: '#6E402D', accent: '#8E5B45', tint: '#FFFDF9' },
      beverages: { border: '#B87A4B', title: '#93592E', accent: '#B87A4B', tint: '#FFFDF9' },
      healthyFats: { border: '#C99748', title: '#9E7027', accent: '#C99748', tint: '#FFFDF9' },
      fruits: { border: '#C98A7E', title: '#A15E52', accent: '#C98A7E', tint: '#FFFDF9' },
      complexCarbs: { border: '#A88E8C', title: '#7A5F5D', accent: '#A88E8C', tint: '#FFFDF9' },
      cerealsBreads: { border: '#755344', title: '#57392C', accent: '#755344', tint: '#FFFDF9' },
    },
  },
  'clinical-slate': {
    isMonochrome: false,
    pageFill: '#FFFFFF',
    titleFill: '#1B365D',
    subtitleFill: '#3D5A80',
    bodyText: '#1E293B',
    mutedText: '#5A6D82',
    bulletFill: '#3D5A80',
    titleFont: '"Times", Georgia, serif',
    cardTitleFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    plateRimStroke: '#1B365D',
    plateFill: '#FFFFFF',
    plateDivider: '#64748B',
    plateHandStroke: '#1B365D',
    plateHandFill: '#FFFFFF',
    plateVegLabel: '#226458',
    plateProteinLabel: '#1B365D',
    plateCarbLabel: '#8C5E2A',
    plateArrowVeg: '#2E7D6F',
    plateArrowProtein: '#3D5A80',
    plateArrowCarb: '#B07938',
    handSkinFill: '#E8EDF3',
    handSkinStroke: '#3D5A80',
    cupFill: '#2B6CB0',
    cupStroke: '#1B365D',
    fatDropFill: '#B88435',
    fatDropText: '#FFFFFF',
    cornerLeafFill: '#DCE7ED',
    cornerCitrusFill: '#8DA9C4',
    cornerBerryFill: '#2E7D6F',
    cornerSeedFill: '#1B365D',
    cards: {
      nonStarchyVeg: { border: '#2E7D6F', title: '#1F5C52', accent: '#2E7D6F', tint: '#FFFFFF' },
      plantProtein: { border: '#3D5A80', title: '#1B365D', accent: '#3D5A80', tint: '#FFFFFF' },
      animalProtein: { border: '#2C4A70', title: '#1B365D', accent: '#2C4A70', tint: '#FFFFFF' },
      beverages: { border: '#4A7C9B', title: '#295775', accent: '#4A7C9B', tint: '#FFFFFF' },
      healthyFats: { border: '#B88435', title: '#8C6220', accent: '#B88435', tint: '#FFFFFF' },
      fruits: { border: '#8E5A68', title: '#6E3F4D', accent: '#8E5A68', tint: '#FFFFFF' },
      complexCarbs: { border: '#5A6E8C', title: '#374B69', accent: '#5A6E8C', tint: '#FFFFFF' },
      cerealsBreads: { border: '#3E536E', title: '#1B365D', accent: '#3E536E', tint: '#FFFFFF' },
    },
  },
};

export const TOOL_SLUG = 'diabetes-plate-method-poster-maker';

export const DEFAULT_POSTER_STATE: PosterFormState = {
  title: 'DIABETES',
  subtitle: 'THE PLATE METHOD',
  footerNote: '9-inch plate guide · Consult your healthcare provider for personalized targets',
  activePresetId: 'classic',
  showPortionIcons: true,
  showPlatePercentages: true,
  showCornerBotanicals: true,
  categories: CLASSIC_CATEGORIES,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((t) => t.id));
const VALID_PRESET_IDS = new Set<DietPresetId>([
  'classic',
  'plant-forward',
  'low-carb',
  'mediterranean',
  'custom',
]);

function sanitizeStringList(raw: unknown, fallback: string[], maxItems = 20): string[] {
  if (!Array.isArray(raw)) {
    return [...fallback];
  }
  const cleaned = raw
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim().slice(0, 80))
    .filter((entry) => entry.length > 0)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : [...fallback];
}

function sanitizeSimpleCategory(
  raw: unknown,
  fallback: SimpleCategoryData,
  maxItems = 18
): SimpleCategoryData {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback, items: [...fallback.items] };
  }
  const obj = raw as Record<string, unknown>;
  return {
    title:
      typeof obj.title === 'string' && obj.title.trim().length > 0
        ? obj.title.slice(0, 42)
        : fallback.title,
    portionLabel:
      typeof obj.portionLabel === 'string'
        ? obj.portionLabel.slice(0, 24)
        : fallback.portionLabel,
    items: sanitizeStringList(obj.items, fallback.items, maxItems),
  };
}

function sanitizeSubheadedCategory(
  raw: unknown,
  fallback: SubheadedCategoryData
): SubheadedCategoryData {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback, items: [...fallback.items] };
  }
  const obj = raw as Record<string, unknown>;
  return {
    title:
      typeof obj.title === 'string' && obj.title.trim().length > 0
        ? obj.title.slice(0, 42)
        : fallback.title,
    subheading:
      typeof obj.subheading === 'string'
        ? obj.subheading.slice(0, 36)
        : fallback.subheading,
    portionLabel:
      typeof obj.portionLabel === 'string'
        ? obj.portionLabel.slice(0, 24)
        : fallback.portionLabel,
    items: sanitizeStringList(obj.items, fallback.items, 12),
  };
}

function sanitizeDualCategory(
  raw: unknown,
  fallback: DualCategoryData
): DualCategoryData {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...fallback,
      primaryItems: [...fallback.primaryItems],
      secondaryItems: [...fallback.secondaryItems],
    };
  }
  const obj = raw as Record<string, unknown>;
  return {
    primarySubheading:
      typeof obj.primarySubheading === 'string' && obj.primarySubheading.trim().length > 0
        ? obj.primarySubheading.slice(0, 32)
        : fallback.primarySubheading,
    primaryPortionLabel:
      typeof obj.primaryPortionLabel === 'string'
        ? obj.primaryPortionLabel.slice(0, 24)
        : fallback.primaryPortionLabel,
    primaryItems: sanitizeStringList(obj.primaryItems, fallback.primaryItems, 10),
    secondarySubheading:
      typeof obj.secondarySubheading === 'string' && obj.secondarySubheading.trim().length > 0
        ? obj.secondarySubheading.slice(0, 32)
        : fallback.secondarySubheading,
    secondaryPortionLabel:
      typeof obj.secondaryPortionLabel === 'string'
        ? obj.secondaryPortionLabel.slice(0, 24)
        : fallback.secondaryPortionLabel,
    secondaryItems: sanitizeStringList(obj.secondaryItems, fallback.secondaryItems, 10),
  };
}

export function cloneCategories(source: PosterCategories): PosterCategories {
  return {
    nonStarchyVeg: { ...source.nonStarchyVeg, items: [...source.nonStarchyVeg.items] },
    plantProtein: { ...source.plantProtein, items: [...source.plantProtein.items] },
    animalProtein: { ...source.animalProtein, items: [...source.animalProtein.items] },
    beverages: { ...source.beverages, items: [...source.beverages.items] },
    healthyFats: { ...source.healthyFats, items: [...source.healthyFats.items] },
    fruits: { ...source.fruits, items: [...source.fruits.items] },
    complexCarbs: { ...source.complexCarbs, items: [...source.complexCarbs.items] },
    cerealsBreads: {
      ...source.cerealsBreads,
      primaryItems: [...source.cerealsBreads.primaryItems],
      secondaryItems: [...source.cerealsBreads.secondaryItems],
    },
  };
}

export function sanitizePosterFormState(
  raw: Record<string, unknown>,
  defaults: PosterFormState
): PosterFormState {
  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 48) : defaults.title;
  const subtitle =
    typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 64) : defaults.subtitle;
  const footerNote =
    typeof raw.footerNote === 'string' ? raw.footerNote.slice(0, 90) : defaults.footerNote;
  const activePresetId: DietPresetId =
    typeof raw.activePresetId === 'string' &&
    VALID_PRESET_IDS.has(raw.activePresetId as DietPresetId)
      ? (raw.activePresetId as DietPresetId)
      : defaults.activePresetId;
  const showPortionIcons =
    typeof raw.showPortionIcons === 'boolean'
      ? raw.showPortionIcons
      : defaults.showPortionIcons;
  const showPlatePercentages =
    typeof raw.showPlatePercentages === 'boolean'
      ? raw.showPlatePercentages
      : defaults.showPlatePercentages;
  const showCornerBotanicals =
    typeof raw.showCornerBotanicals === 'boolean'
      ? raw.showCornerBotanicals
      : defaults.showCornerBotanicals;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  const rawCats =
    raw.categories && typeof raw.categories === 'object' && !Array.isArray(raw.categories)
      ? (raw.categories as Record<string, unknown>)
      : {};

  const categories: PosterCategories = {
    nonStarchyVeg: sanitizeSimpleCategory(rawCats.nonStarchyVeg, defaults.categories.nonStarchyVeg, 20),
    plantProtein: sanitizeSimpleCategory(rawCats.plantProtein, defaults.categories.plantProtein, 12),
    animalProtein: sanitizeSimpleCategory(rawCats.animalProtein, defaults.categories.animalProtein, 20),
    beverages: sanitizeSimpleCategory(rawCats.beverages, defaults.categories.beverages, 16),
    healthyFats: sanitizeSimpleCategory(rawCats.healthyFats, defaults.categories.healthyFats, 12),
    fruits: sanitizeSimpleCategory(rawCats.fruits, defaults.categories.fruits, 14),
    complexCarbs: sanitizeSubheadedCategory(rawCats.complexCarbs, defaults.categories.complexCarbs),
    cerealsBreads: sanitizeDualCategory(rawCats.cerealsBreads, defaults.categories.cerealsBreads),
  };

  return {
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
  };
}
