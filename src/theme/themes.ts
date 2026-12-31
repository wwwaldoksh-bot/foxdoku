/**
 * Foxdoku Multi-Theme, Unlockable Fox Skin & Color-Blind Pattern System
 */

export type ThemeId = 'autumn' | 'night' | 'winter' | 'sakura';
export type FoxSkinId = 'red' | 'starlight' | 'arctic' | 'sakura';

export type AppTheme = {
  id: ThemeId;
  name: string;
  emoji: string;
  tagline: string;
  isDark: boolean;
  unlockSolved: number;
  defaultSkin: FoxSkinId;
  bg: string;
  surface: string;
  surfaceMuted: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  border: string;
  boardCardBorder: string;
  foxOrange: string;
  foxOrangeShadow: string;
  greenAccent: string;
  greenSoft: string;
  heartRed: string;
  heartRedSoft: string;
  badgeRed: string;
  badgeGreen: string;
  gold: string;
  goldSoft: string;
  indigo: string;
  indigoSoft: string;
  mysteryBg: string;
  errorFlash: string;
  tiles: readonly string[];
};

export type FoxSkinSpec = {
  id: FoxSkinId;
  name: string;
  emoji: string;
  unlockSolved: number;
  furTop: string;
  furBot: string;
  earTip: string;
  innerEar: string;
  cheek: string;
  creamTop: string;
  creamBot: string;
};

export const FOX_SKINS: Record<FoxSkinId, FoxSkinSpec> = {
  red: {
    id: 'red',
    name: 'Autumn Red',
    emoji: '🦊',
    unlockSolved: 0,
    furTop: '#F88A3E',
    furBot: '#DD5421',
    earTip: '#572D1A',
    innerEar: '#FFDFD3',
    cheek: '#FF8FA3',
    creamTop: '#FFFFFF',
    creamBot: '#FFF2E4',
  },
  starlight: {
    id: 'starlight',
    name: 'Starlight Kitsune',
    emoji: '🌙',
    unlockSolved: 0,
    furTop: '#FFD25A',
    furBot: '#E18D1B',
    earTip: '#483459',
    innerEar: '#FFF0C2',
    cheek: '#FF9BB3',
    creamTop: '#FFFDF5',
    creamBot: '#FBEED2',
  },
  arctic: {
    id: 'arctic',
    name: 'Arctic Snow',
    emoji: '❄️',
    unlockSolved: 3,
    furTop: '#EEF5FC',
    furBot: '#CBDDF0',
    earTip: '#5F7C9E',
    innerEar: '#FFD9E3',
    cheek: '#FFA5BC',
    creamTop: '#FFFFFF',
    creamBot: '#F3F8FD',
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura Blossom',
    emoji: '🌸',
    unlockSolved: 6,
    furTop: '#FBA4BC',
    furBot: '#E0678D',
    earTip: '#6E2F49',
    innerEar: '#FFE9F0',
    cheek: '#FF759B',
    creamTop: '#FFFFFF',
    creamBot: '#FFF0F5',
  },
};

export const THEMES: Record<ThemeId, AppTheme> = {
  autumn: {
    id: 'autumn',
    name: 'Cozy Autumn',
    emoji: '🍁',
    tagline: 'Warm cream & candy pastels',
    isDark: false,
    unlockSolved: 0,
    defaultSkin: 'red',
    bg: '#FAF4EE',
    surface: '#FFFFFF',
    surfaceMuted: '#EFE6DE',
    ink: '#6E483B',
    inkSoft: '#8A6355',
    inkMuted: '#AE8E80',
    border: '#ECE1D7',
    boardCardBorder: '#EFE6DE',
    foxOrange: '#F49422',
    foxOrangeShadow: '#C76D0E',
    greenAccent: '#45BA65',
    greenSoft: '#E5F7EA',
    heartRed: '#EC4B4D',
    heartRedSoft: '#FDE8E8',
    badgeRed: '#F2474A',
    badgeGreen: '#28C756',
    gold: '#F5B526',
    goldSoft: '#FFF5DA',
    indigo: '#8EA2EE',
    indigoSoft: '#ECEFFD',
    mysteryBg: '#C4B7AD',
    errorFlash: '#F14949',
    tiles: [
      '#46B5A7', '#F7A5C6', '#5B78B8', '#EC77AF', '#FFA666',
      '#74BEE8', '#E1BE45', '#91CE74', '#9F82DC', '#A3BED6',
    ],
  },
  night: {
    id: 'night',
    name: 'Starlit Night',
    emoji: '🌙',
    tagline: 'Eye-friendly dark Zen mode',
    isDark: true,
    unlockSolved: 0,
    defaultSkin: 'starlight',
    bg: '#161822',
    surface: '#232637',
    surfaceMuted: '#2E3247',
    ink: '#F7EFE7',
    inkSoft: '#CFC5BC',
    inkMuted: '#8F889C',
    border: '#34384E',
    boardCardBorder: '#353A52',
    foxOrange: '#F58549',
    foxOrangeShadow: '#B94E18',
    greenAccent: '#58D67D',
    greenSoft: '#1E382A',
    heartRed: '#FF6464',
    heartRedSoft: '#3B2028',
    badgeRed: '#F25555',
    badgeGreen: '#43C96B',
    gold: '#FFC745',
    goldSoft: '#3B321B',
    indigo: '#83A4E6',
    indigoSoft: '#222E47',
    mysteryBg: '#464A62',
    errorFlash: '#F24D4D',
    tiles: [
      '#6EB85B', '#E3AC22', '#C7497C', '#4B96D4', '#7A8FB5',
      '#DF7A5E', '#9373CF', '#39AE9B', '#B58058', '#DA6F9F',
    ],
  },
  winter: {
    id: 'winter',
    name: 'Arctic Snow',
    emoji: '❄️',
    tagline: 'Crisp winter frost & aurora',
    isDark: false,
    unlockSolved: 3,
    defaultSkin: 'arctic',
    bg: '#EEF5FB',
    surface: '#FFFFFF',
    surfaceMuted: '#E0ECF7',
    ink: '#243B55',
    inkSoft: '#486581',
    inkMuted: '#829AB1',
    border: '#D9E6F2',
    boardCardBorder: '#D2E2F0',
    foxOrange: '#4A90D9',
    foxOrangeShadow: '#2A629F',
    greenAccent: '#38B2AC',
    greenSoft: '#E1F7F5',
    heartRed: '#EF4E5E',
    heartRedSoft: '#FDE8EA',
    badgeRed: '#EF4E5E',
    badgeGreen: '#38B2AC',
    gold: '#F2B830',
    goldSoft: '#FFF6DC',
    indigo: '#5A78A8',
    indigoSoft: '#E3EEF9',
    mysteryBg: '#B4C6D8',
    errorFlash: '#EF4E5E',
    tiles: [
      '#6CC7B7', '#67B3E8', '#9890E3', '#E88CB4', '#F4C152',
      '#78C87A', '#7FA5CA', '#E98D74', '#B58CE0', '#5EC2D8',
    ],
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura Bloom',
    emoji: '🌸',
    tagline: 'Soft Kyoto spring blossoms',
    isDark: false,
    unlockSolved: 6,
    defaultSkin: 'sakura',
    bg: '#FDF1F5',
    surface: '#FFFFFF',
    surfaceMuted: '#F7E1E8',
    ink: '#5E2D40',
    inkSoft: '#854D62',
    inkMuted: '#B07D91',
    border: '#F2D8E1',
    boardCardBorder: '#EED0DB',
    foxOrange: '#E6638E',
    foxOrangeShadow: '#B23862',
    greenAccent: '#48B57C',
    greenSoft: '#E4F7ED',
    heartRed: '#F04A68',
    heartRedSoft: '#FDE6EB',
    badgeRed: '#F04A68',
    badgeGreen: '#48B57C',
    gold: '#F5B53B',
    goldSoft: '#FFF4DA',
    indigo: '#7E6EB5',
    indigoSoft: '#EFEBF9',
    mysteryBg: '#D4B6C2',
    errorFlash: '#F04A68',
    tiles: [
      '#EE85A7', '#86CE8A', '#F9C356', '#72B8E8', '#B793E0',
      '#F5967B', '#64C7BA', '#D29B7B', '#A3B6D9', '#E06C98',
    ],
  },
};

export const THEME_ORDER: ThemeId[] = ['autumn', 'night', 'winter', 'sakura'];
export const SKIN_ORDER: FoxSkinId[] = ['red', 'starlight', 'arctic', 'sakura'];

/**
 * High-contrast subtle corner symbols for Color-Blind Pattern Mode (10 distinct shapes)
 */
export const COLOR_BLIND_SYMBOLS: readonly string[] = [
  '●', '▲', '■', '◆', '★', '✚', '♥', '⬟', '✦', '◉',
];

export function getTheme(id: ThemeId): AppTheme {
  return THEMES[id] ?? THEMES.autumn;
}

export function getFoxSkin(id: FoxSkinId): FoxSkinSpec {
  return FOX_SKINS[id] ?? FOX_SKINS.red;
}
