/**
 * Foxdoku — Cozy Warm Cream & Candy-Pastel Visual System
 * Directly calibrated to match Meowdoku's airy, vibrant, ultra-clean mobile UI.
 */
export const PALETTE = {
  // Cozy warm cream canvas & crisp white cards
  bg: '#FAF2EC',
  bgAccent: '#F5E8DE',
  surface: '#FFFFFF',
  surfaceSoft: '#FFFDFB',
  surfaceMuted: '#F3E7DD',

  // Warm chocolate-brown typography (softer and cozier than harsh black)
  ink: '#5C3A28',
  inkDark: '#47291A',
  inkSoft: '#7D5C49',
  inkMuted: '#A18473',
  border: '#EFE2D7',
  boardCardBorder: '#EAE0D7',

  // Brand & interactive accents
  foxOrange: '#F07138',
  foxOrangeDeep: '#D55620',
  foxOrangeShadow: '#BA4514',
  greenAccent: '#43B562',
  greenSoft: '#E5F7EA',
  heartRed: '#F14949',
  heartRedSoft: '#FDE8E8',
  badgeRed: '#EE4B4B',
  badgeGreen: '#3AC462',
  gold: '#F6B427',
  goldSoft: '#FFF5DA',
  indigo: '#5A78A8',
  indigoSoft: '#EAF0FA',

  // Cell states
  xMarkManual: 'rgba(255, 255, 255, 0.96)',
  xMarkAuto: 'rgba(255, 255, 255, 0.72)',
  mysteryBg: '#C7B8AC',
  errorFlash: '#F14949',
  hintTargetGlow: '#F6B427',
  hintContextGlow: '#5C3A28',
};

/**
 * 10 vibrant, joyful candy-pastel tile colors matching Meowdoku's iconic board palette.
 * High luminance contrast against thick pure-white X marks and the smooth shaded Fox piece.
 */
export const TERRITORY_COLORS: readonly string[] = [
  '#95D16B', // 0: Fresh Meadow Green
  '#FBC41E', // 1: Sunny Honey Gold
  '#CD4B7D', // 2: Berry Magenta
  '#5CAEE8', // 3: Sky Ocean Blue
  '#A5B9D6', // 4: Periwinkle Mist
  '#F48A6C', // 5: Coral Persimmon
  '#A98AE0', // 6: Soft Wisteria Violet
  '#4CC7B1', // 7: Mint Celadon
  '#C9946A', // 8: Warm Mocha Cedar
  '#F087B3', // 9: Sakura Blossom Pink
];

export function getTerritoryColor(regionIndex: number): string {
  return TERRITORY_COLORS[regionIndex % TERRITORY_COLORS.length];
}
