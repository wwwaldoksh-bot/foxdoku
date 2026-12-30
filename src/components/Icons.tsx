import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { PALETTE } from '../theme/palette';
import { FoxSkinId, getFoxSkin } from '../theme/themes';

type IconProps = {
  size?: number;
  color?: string;
};

/**
 * Soft-3D shaded, outline-free adorable Kitsune Fox head piece
 * supporting 4 unlockable skins + cute idle blinking & winking expressions.
 */
export const FoxIcon: React.FC<{
  size?: number;
  skin?: FoxSkinId;
  golden?: boolean;
  winking?: boolean;
  blinking?: boolean;
  sleeping?: boolean;
}> = ({
  size = 40,
  skin = 'red',
  golden = false,
  winking = false,
  blinking = false,
  sleeping = false,
}) => {
  const spec = getFoxSkin(golden ? 'starlight' : skin);
  const gradId = `foxG_${spec.id}`;
  const creamId = `foxC_${spec.id}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id={gradId} x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor={spec.furTop} />
          <Stop offset="1" stopColor={spec.furBot} />
        </LinearGradient>
        <RadialGradient id={creamId} cx="50%" cy="40%" r="60%">
          <Stop offset="0" stopColor={spec.creamTop} />
          <Stop offset="1" stopColor={spec.creamBot} />
        </RadialGradient>
      </Defs>

      {/* Soft contact shadow under chin */}
      <Ellipse cx="32" cy="56.5" rx="17" ry="4" fill="rgba(71, 41, 26, 0.16)" />

      {/* Left Ear */}
      <Path
        d="M11.5 29 L9.5 9.5 C9.2 6.8 12.2 5.2 14.4 6.8 L27.5 17 Z"
        fill={spec.furTop}
      />
      <Path d="M10.4 16 L9.5 9.5 C9.3 7.2 12 5.6 14.1 6.9 L18.5 10.2 Z" fill={spec.earTip} />
      <Path d="M15 23 L14 13.5 L22.5 19 Z" fill={spec.innerEar} />

      {/* Right Ear */}
      <Path
        d="M52.5 29 L54.5 9.5 C54.8 6.8 51.8 5.2 49.6 6.8 L36.5 17 Z"
        fill={spec.furTop}
      />
      <Path d="M53.6 16 L54.5 9.5 C54.7 7.2 52 5.6 49.9 6.9 L45.5 10.2 Z" fill={spec.earTip} />
      <Path d="M49 23 L50 13.5 L41.5 19 Z" fill={spec.innerEar} />

      {/* Soft Chubby Head */}
      <Path
        d="M8.5 35 C8.5 21 19 14.5 32 14.5 C45 14.5 55.5 21 55.5 35 C55.5 46.5 44.5 54.5 32 54.5 C19.5 54.5 8.5 46.5 8.5 35 Z"
        fill={`url(#${gradId})`}
      />

      {/* Subtle top fur sheen highlight */}
      <Ellipse cx="32" cy="20" rx="11" ry="3.5" fill="rgba(255,255,255,0.22)" />

      {/* Fluffy White Cheek Mask */}
      <Path
        d="M9 35.5 C13.5 32.5 20.5 34.5 26 40.5 C28.5 43.2 30.2 45 32 45 C33.8 45 35.5 43.2 38 40.5 C43.5 34.5 50.5 32.5 55 35.5 C54.2 46.5 43.8 54.5 32 54.5 C20.2 54.5 9.8 46.5 9 35.5 Z"
        fill={`url(#${creamId})`}
      />

      {/* Little forehead tuft */}
      <Path d="M29.5 21.5 Q32 19 34.5 21.5 Q32 25.5 29.5 21.5 Z" fill="#FFF7EB" opacity={0.9} />

      {/* Expressive Big Glossy Eyes (or Sleeping / Blinking / Winking) */}
      {sleeping ? (
        <>
          <Path d="M18.5 34.5 Q22.5 38 26.5 34.5" stroke="#47291A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <Path d="M37.5 34.5 Q41.5 38 45.5 34.5" stroke="#47291A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </>
      ) : blinking ? (
        <>
          <Path d="M18.5 34 Q22.5 30.6 26.5 34" stroke="#3B2216" strokeWidth="2.7" strokeLinecap="round" fill="none" />
          <Path d="M37.5 34 Q41.5 30.6 45.5 34" stroke="#3B2216" strokeWidth="2.7" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <Circle cx="22.5" cy="33.5" r="4.1" fill="#3B2216" />
          <Circle cx="24" cy="31.9" r="1.5" fill="#FFFFFF" />
          <Circle cx="21" cy="35" r="0.7" fill="rgba(255,255,255,0.65)" />
          {winking ? (
            <Path
              d="M37.5 34 Q41.5 30.2 45.5 34"
              stroke="#3B2216"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <>
              <Circle cx="41.5" cy="33.5" r="4.1" fill="#3B2216" />
              <Circle cx="43" cy="31.9" r="1.5" fill="#FFFFFF" />
              <Circle cx="40" cy="35" r="0.7" fill="rgba(255,255,255,0.65)" />
            </>
          )}
        </>
      )}

      {/* Airbrushed rosy cheeks */}
      <Ellipse cx="16.5" cy="40.5" rx="4" ry="2.3" fill={spec.cheek} opacity={0.55} />
      <Ellipse cx="47.5" cy="40.5" rx="4" ry="2.3" fill={spec.cheek} opacity={0.55} />

      {/* Cute dark button nose & sweet smile */}
      <Ellipse cx="32" cy="42.5" rx="3.1" ry="2.2" fill="#47291A" />
      <Ellipse cx="31.2" cy="41.8" rx="1" ry="0.6" fill="rgba(255,255,255,0.5)" />
      <Path
        d="M27.8 46.5 Q30 49 32 46.8 Q34 49 36.2 46.5"
        stroke="#47291A"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
};

/**
 * Iconic FOXDOKU Logo Wordmark adapting cleanly to Light and Dark themes.
 */
export const FoxdokuLogo: React.FC<{ width?: number; dark?: boolean }> = ({
  width = 250,
  dark = false,
}) => {
  const height = Math.round(width * 0.25);
  const letterFill = dark ? '#F7EFE7' : '#5C3019';
  const strokeCol = dark ? '#F7EFE7' : '#5C3019';
  const headFill = dark ? '#2A2E44' : '#FFFFFF';

  return (
    <Svg width={width} height={height} viewBox="0 0 320 80">
      <SvgText x="14" y="57" fontSize="50" fontWeight="900" fill={letterFill} fontFamily="System">
        F
      </SvgText>

      <Path
        d="M57 22 L54 11 C53.8 9.2 55.8 8.3 57.2 9.4 L66 17 C69 16 75 16 78 17 L86.8 9.4 C88.2 8.3 90.2 9.2 90 11 L87 22 C91 27 93 33 93 40 C93 52 84 60 72 60 C60 60 51 52 51 40 C51 33 53 27 57 22 Z"
        fill={headFill}
        stroke={strokeCol}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <Circle cx="72" cy="40" r="10.5" fill="#F07138" />

      <SvgText x="99" y="57" fontSize="50" fontWeight="900" fill={letterFill} fontFamily="System">
        XD
      </SvgText>

      <Path
        d="M200 57 C204 69 219 74 231 66 C236 63 238 58 235 54 C232 51 227 53 223 56 C218 60 211 60 208 55 Z"
        fill="#F07138"
        stroke={strokeCol}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <Path
        d="M230 65 C235 62 237 58 235 54 C232.5 52 229 53 226.5 55.5 Z"
        fill="#FFFFFF"
      />
      <Path
        d="M182 22 L179 11 C178.8 9.2 180.8 8.3 182.2 9.4 L191 17 C194 16 200 16 203 17 L211.8 9.4 C213.2 8.3 215.2 9.2 215 11 L212 22 C216 27 218 33 218 40 C218 52 209 60 197 60 C185 60 176 52 176 40 C176 33 178 27 182 22 Z"
        fill={headFill}
        stroke={strokeCol}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <Circle cx="197" cy="40" r="10.5" fill="#FBC41E" />

      <SvgText x="225" y="57" fontSize="50" fontWeight="900" fill={letterFill} fontFamily="System">
        KU
      </SvgText>
    </Svg>
  );
};

/**
 * Glossy 3D-shaded red Heart icon matching Meowdoku's HUD hearts.
 */
export const HeartIcon: React.FC<{ size?: number; filled?: boolean }> = ({
  size = 22,
  filled = true,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="heartGloss" x1="0.2" y1="0" x2="0.8" y2="1">
        <Stop offset="0" stopColor="#FF6B6B" />
        <Stop offset="1" stopColor="#E12D39" />
      </LinearGradient>
    </Defs>
    <Path
      d="M12 20.8 C12 20.8 3.2 15.2 3.2 8.9 C3.2 5.7 5.7 3.5 8.5 3.5 C10.2 3.5 11.4 4.4 12 5.7 C12.6 4.4 13.8 3.5 15.5 3.5 C18.3 3.5 20.8 5.7 20.8 8.9 C20.8 15.2 12 20.8 12 20.8 Z"
      fill={filled ? 'url(#heartGloss)' : '#EFE3DA'}
    />
    {filled && (
      <Ellipse
        cx="7.8"
        cy="7.6"
        rx="2.1"
        ry="1.2"
        rotation="-30"
        origin="7.8, 7.6"
        fill="rgba(255,255,255,0.52)"
      />
    )}
  </Svg>
);

/**
 * Thick rounded-cap white X SVG matching Meowdoku's clean tile X marks.
 */
export const TileXMark: React.FC<{ size?: number; manual?: boolean }> = ({
  size = 22,
  manual = true,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M6.2 6.2 L17.8 17.8 M17.8 6.2 L6.2 17.8"
      stroke={manual ? PALETTE.xMarkManual : PALETTE.xMarkAuto}
      strokeWidth={manual ? '3.5' : '3.0'}
      strokeLinecap="round"
    />
  </Svg>
);

/**
 * Glowing Golden Lightbulb — Exact Meowdoku Hint icon!
 */
export const LightbulbIcon: React.FC<IconProps> = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Defs>
      <RadialGradient id="bulbGlow" cx="45%" cy="35%" r="60%">
        <Stop offset="0" stopColor="#FFF08A" />
        <Stop offset="0.65" stopColor="#FBC41E" />
        <Stop offset="1" stopColor="#EA8C15" />
      </RadialGradient>
    </Defs>
    {/* Outer soft glow */}
    <Circle cx="14" cy="12" r="10.5" fill="rgba(251, 196, 30, 0.2)" />
    {/* Bulb glass */}
    <Path
      d="M14 3.5 C9.6 3.5 6.5 6.8 6.5 11 C6.5 13.7 8 15.8 9.6 17.4 C10.3 18.1 10.6 19 10.7 20 H17.3 C17.4 19 17.7 18.1 18.4 17.4 C20 15.8 21.5 13.7 21.5 11 C21.5 6.8 18.4 3.5 14 3.5 Z"
      fill="url(#bulbGlow)"
    />
    {/* Specular shine */}
    <Ellipse cx="11.2" cy="8.5" rx="2" ry="3.2" rotation="20" origin="11.2, 8.5" fill="rgba(255,255,255,0.65)" />
    {/* Base cap */}
    <Rect x="10.5" y="20.4" width="7" height="2.2" rx="1" fill="#8C7365" />
    <Rect x="11.5" y="23.2" width="5" height="2" rx="1" fill="#6E5649" />
  </Svg>
);

/**
 * Minimalist Warm-Brown Trash Can — Exact Meowdoku Clear icon!
 */
export const TrashIcon: React.FC<IconProps> = ({
  size = 24,
  color = PALETTE.ink,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4.5 7 H19.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
    <Path
      d="M9 7 V5 C9 4.2 9.7 3.5 10.5 3.5 H13.5 C14.3 3.5 15 4.2 15 5 V7"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
      fill="none"
    />
    <Path
      d="M6.8 7 L7.8 19 C7.9 20 8.7 20.8 9.7 20.8 H14.3 C15.3 20.8 16.1 20 16.2 19 L17.2 7"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M10.2 11 V16.5 M13.8 11 V16.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
  </Svg>
);

/**
 * Clean 3x3 Grid — Exact Meowdoku Coordinates button icon!
 */
export const CoordsGridIcon: React.FC<IconProps> = ({
  size = 24,
  color = PALETTE.ink,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect
      x="3.5"
      y="3.5"
      width="17"
      height="17"
      rx="3.5"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Path
      d="M9.2 3.5 V20.5 M14.8 3.5 V20.5 M3.5 9.2 H20.5 M3.5 14.8 H20.5"
      stroke={color}
      strokeWidth="1.7"
    />
  </Svg>
);

/**
 * Warm-brown Settings Gear icon matching Meowdoku's top-right circular button.
 */
export const SettingsIcon: React.FC<IconProps> = ({
  size = 22,
  color = PALETTE.ink,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 15.2 A3.2 3.2 0 1 0 12 8.8 A3.2 3.2 0 1 0 12 15.2 Z"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
    />
    <Path
      d="M19.4 13.5 C19.5 13 19.5 12.5 19.5 12 C19.5 11.5 19.5 11 19.4 10.5 L21.2 9.1 C21.4 8.9 21.4 8.6 21.3 8.4 L19.6 5.5 C19.5 5.3 19.2 5.2 19 5.3 L16.9 6.1 C16.4 5.7 15.8 5.4 15.2 5.1 L14.9 2.9 C14.9 2.6 14.6 2.5 14.4 2.5 H10.9 C10.6 2.5 10.4 2.6 10.4 2.9 L10.1 5.1 C9.5 5.4 8.9 5.7 8.4 6.1 L6.3 5.3 C6.1 5.2 5.8 5.3 5.7 5.5 L4 8.4 C3.9 8.6 3.9 8.9 4.1 9.1 L5.9 10.5 C5.8 11 5.8 11.5 5.8 12 C5.8 12.5 5.8 13 5.9 13.5 L4.1 14.9 C3.9 15.1 3.9 15.4 4 15.6 L5.7 18.5 C5.8 18.7 6.1 18.8 6.3 18.7 L8.4 17.9 C8.9 18.3 9.5 18.6 10.1 18.9 L10.4 21.1 C10.4 21.4 10.6 21.5 10.9 21.5 H14.4 C14.6 21.5 14.9 21.4 14.9 21.1 L15.2 18.9 C15.8 18.6 16.4 18.3 16.9 17.9 L19 18.7 C19.2 18.8 19.5 18.7 19.6 18.5 L21.3 15.6 C21.4 15.4 21.4 15.1 21.2 14.9 L19.4 13.5 Z"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </Svg>
);

export const BackIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.ink }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M19 12 H6 M11.5 6.5 L6 12 L11.5 17.5"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const UndoIcon: React.FC<IconProps> = ({ size = 20, color = PALETTE.ink }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M9 14 L4 9 L9 4"
      stroke={color}
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path
      d="M4 9 H14.5 C18.1 9 20.5 11.4 20.5 14.5 C20.5 17.6 18.1 20 14.5 20 H10"
      stroke={color}
      strokeWidth="2.3"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export const CalendarIcon: React.FC<IconProps> = ({
  size = 24,
  color = PALETTE.foxOrange,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="3" y="5" width="18" height="16" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2" />
    <Path d="M3 10 H21" stroke={color} strokeWidth="2" />
    <Path d="M8 3 V7 M16 3 V7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    <Circle cx="12" cy="15" r="2.3" fill={color} />
  </Svg>
);

export const TrophyIcon: React.FC<IconProps> = ({ size = 20, color = PALETTE.gold }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M7 4 H17 V10 C17 13 14.8 15 12 15 C9.2 15 7 13 7 10 Z"
      fill={color}
    />
    <Path
      d="M7 6 H4.5 C4.5 9 5.5 10.5 7 10.5 M17 6 H19.5 C19.5 9 18.5 10.5 17 10.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    <Path d="M12 15 V19 M8.5 19 H15.5" stroke="#C58012" strokeWidth="2.3" strokeLinecap="round" />
  </Svg>
);

export const FlameIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.foxOrange }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12.5 2.5 C12.5 2.5 18 7 18 13 C18 16.8 15.3 20 12 20 C8.7 20 6 16.8 6 13 C6 10.3 7.5 8 9 6.5 C9 8.5 10.2 9.5 10.8 9.5 C10.4 7.2 11.4 4.5 12.5 2.5 Z"
      fill={color}
    />
  </Svg>
);

export const HelpCircleIcon: React.FC<IconProps> = ({
  size = 20,
  color = PALETTE.ink,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="2.1" fill="none" />
    <Path
      d="M9.5 9.2 C9.5 7.7 10.6 6.8 12.1 6.8 C13.5 6.8 14.6 7.7 14.6 9 C14.6 10.2 13.7 10.8 12.8 11.4 C12.2 11.8 12 12.2 12 13.2"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
      fill="none"
    />
    <Circle cx="12" cy="16.8" r="1.3" fill={color} />
  </Svg>
);
