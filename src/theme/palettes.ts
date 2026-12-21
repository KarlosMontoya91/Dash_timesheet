export type PaletteId = 'spectrum' | 'citrus' | 'lagoon' | 'berry';
export type ThemeMode = 'light' | 'dark';

export interface PaletteDefinition {
  id: PaletteId;
  name: string;
  description: string;
  colors: [string, string, string, string];
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  glow: string;
}

export const PALETTES: Record<PaletteId, PaletteDefinition> = {
  spectrum: {
    id: 'spectrum',
    name: 'Spectrum',
    description: 'Violet, pink, lime, amber',
    colors: ['#6b3cea', '#f34a88', '#b7ed52', '#f7b341'],
    gradientFrom: '#7c4dff',
    gradientVia: '#6b3cea',
    gradientTo: '#5225c9',
    glow: 'rgba(107, 60, 234, 0.32)',
  },
  citrus: {
    id: 'citrus',
    name: 'Citrus',
    description: 'Orange, sun, green, violet',
    colors: ['#e45632', '#f7c93e', '#38c57a', '#864bef'],
    gradientFrom: '#f0714b',
    gradientVia: '#e45632',
    gradientTo: '#bf3b1a',
    glow: 'rgba(228, 86, 50, 0.30)',
  },
  lagoon: {
    id: 'lagoon',
    name: 'Lagoon',
    description: 'Teal, coral, sand, lilac',
    colors: ['#1aac8b', '#f26c5a', '#eac249', '#9c62f5'],
    gradientFrom: '#29c4a1',
    gradientVia: '#1aac8b',
    gradientTo: '#0f866b',
    glow: 'rgba(26, 172, 139, 0.30)',
  },
  berry: {
    id: 'berry',
    name: 'Berry',
    description: 'Magenta, violet, peach, mint',
    colors: ['#c82379', '#8a4df0', '#f69260', '#3fd494'],
    gradientFrom: '#e14295',
    gradientVia: '#c82379',
    gradientTo: '#9e145c',
    glow: 'rgba(200, 35, 121, 0.32)',
  },
};

export const PALETTE_ORDER: PaletteId[] = ['spectrum', 'citrus', 'lagoon', 'berry'];
