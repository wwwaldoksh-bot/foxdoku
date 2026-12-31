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
 * Iconic stacked 2-line FOXDOKU Wordmark matching Meowdoku's playful stacked logo:
 * Top line: F [Periwinkle Fox-Ear O] X
 * Bottom line: D [Orange Fox-Tail O] K U
 */
export const FoxdokuLogo: React.FC<{ width?: number; dark?: boolean }> = ({
  width = 210,
  dark = false,
}) => {
  const height = Math.round(width * 0.56);
  const brown = dark ? '#F7EFE7' : '#805239';
  const blueEar = '#8EA2EE';
  const orangeO = '#F49422';

  return (
    <Svg width={width} height={height} viewBox="0 0 240 134">
      {/* TOP LINE: F  O(fox-ears)  X */}
      <SvgText
        x="42"
        y="56"
        fontSize="50"
        fontWeight="900"
        fill={brown}
        fontFamily="System"
      >
        F
      </SvgText>

      {/* Stylized Fox-Ear 'O' ring (periwinkle blue) */}
      <Path
        d="M95 27 L91 12 C90.6 9.5 93.4 8 95.5 9.6 L106 18 C110 16.8 117 16.8 121 18 L131.5 9.6 C133.6 8 136.4 9.5 136 12 L132 27 C135.8 31.8 137.5 37.5 137.5 43.2 C137.5 52.8 130.5 58 123 58 C119.5 58 117.2 55.2 118.4 52.4 C121.6 49.5 123.6 46 123.6 41.5 C123.6 34.8 119.3 30 113.5 30 C107.7 30 103.4 34.8 103.4 41.5 C103.4 46 105.4 49.5 108.6 52.4 C109.8 55.2 107.5 58 104 58 C96.5 58 89.5 52.8 89.5 43.2 C89.5 37.5 91.2 31.8 95 27 Z"
        fill={blueEar}
      />

      <SvgText
        x="146"
        y="56"
        fontSize="50"
        fontWeight="900"
        fill={brown}
        fontFamily="System"
      >
        X
      </SvgText>

      {/* BOTTOM LINE: D  O(orange)  K  U + curling fox tail */}
      <SvgText
        x="16"
        y="108"
        fontSize="50"
        fontWeight="900"
        fill={brown}
        fontFamily="System"
      >
        D
      </SvgText>

      {/* Warm tangerine open 'O' */}
      <Path
        d="M84 68 C97 68 106.5 77 106.5 89.5 C106.5 99.5 100 107.5 91 109.8 C88 110.5 85.4 108 86.2 105.2 C89.4 102.5 92.2 97.6 92.2 90.2 C92.2 82.8 88.6 78.8 84 78.8 C79.4 78.8 75.8 82.8 75.8 90.2 C75.8 97.6 78.6 102.5 81.8 105.2 C82.6 108 80 110.5 77 109.8 C68 107.5 61.5 99.5 61.5 89.5 C61.5 77 71 68 84 68 Z"
        fill={orangeO}
      />

      {/* Curled bushy fox tail sweeping below O-K */}
      <Path
        d="M119 102 C118 119 104 128 89 124 C84.5 122.8 83 118.2 85.5 115.2 C88 112.5 92.5 114.2 96.5 115.4 C103.5 117.4 108.5 113 109.5 105 Z"
        fill={brown}
      />
      {/* White fox tail tip stripes */}
      <Path
        d="M90 124.2 C85.5 123 83.4 118.5 85.5 115.2 C88 112.8 91.5 114 93.8 115.2 L91.8 124.4 Z"
        fill={orangeO}
      />
      <Circle cx="86.8" cy="118.8" r="3.4" fill="#FFFFFF" />

      <SvgText
        x="113"
        y="108"
        fontSize="50"
        fontWeight="900"
        fill={brown}
        fontFamily="System"
      >
        KU
      </SvgText>
    </Svg>
  );
};

/**
 * Adorable standing full-body Chibi Fox mascot for the Home Screen
 * (matching Meowdoku's center full-body pet companion).
 */
export const FoxFullBodyIcon: React.FC<{
  size?: number;
  skin?: FoxSkinId;
  happy?: boolean;
}> = ({ size = 148, skin = 'red', happy = false }) => {
  const spec = getFoxSkin(skin);
  const gBody = `fbody_${spec.id}`;
  const gCream = `fcream_${spec.id}`;
  const height = Math.round(size * 1.18);

  return (
    <Svg width={size} height={height} viewBox="0 0 120 142">
      <Defs>
        <LinearGradient id={gBody} x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor={spec.furTop} />
          <Stop offset="1" stopColor={spec.furBot} />
        </LinearGradient>
        <RadialGradient id={gCream} cx="50%" cy="40%" r="60%">
          <Stop offset="0" stopColor={spec.creamTop} />
          <Stop offset="1" stopColor={spec.creamBot} />
        </RadialGradient>
      </Defs>

      {/* Soft ground shadow */}
      <Ellipse cx="60" cy="133" rx="34" ry="7" fill="rgba(110, 72, 59, 0.14)" />

      {/* Bushy Fox Tail curling out to the left */}
      <Path
        d="M42 112 C22 118 10 107 13 94 C15.5 84 26 83 34 91 C38 95 41 102 45 106 Z"
        fill={`url(#${gBody})`}
      />
      <Path
        d="M20 90 C14 91 11.5 96 13 102 C15 107 20 110 25 109 C24 102 24 95 20 90 Z"
        fill="#FFFFFF"
      />

      {/* Torso */}
      <Path
        d="M36 92 C36 74 46 66 60 66 C74 66 84 74 84 92 C84 114 75 126 60 126 C45 126 36 114 36 92 Z"
        fill={`url(#${gBody})`}
      />
      {/* Soft cream belly oval */}
      <Ellipse cx="60" cy="100" rx="15" ry="20" fill={`url(#${gCream})`} />

      {/* Little side arms */}
      <Ellipse cx="37" cy="95" rx="7" ry="13" rotation="12" origin="37, 95" fill={`url(#${gBody})`} />
      <Ellipse cx="83" cy="95" rx="7" ry="13" rotation="-12" origin="83, 95" fill={`url(#${gBody})`} />
      <Ellipse cx="35.5" cy="105" rx="5.5" ry="4.5" fill={spec.creamTop} />
      <Ellipse cx="84.5" cy="105" rx="5.5" ry="4.5" fill={spec.creamTop} />

      {/* Cute little standing feet */}
      <Ellipse cx="49" cy="126" rx="10" ry="6.5" fill={spec.earTip} />
      <Ellipse cx="71" cy="126" rx="10" ry="6.5" fill={spec.earTip} />
      <Ellipse cx="49" cy="127" rx="8.5" ry="4.8" fill="#FFFFFF" />
      <Ellipse cx="71" cy="127" rx="8.5" ry="4.8" fill="#FFFFFF" />

      {/* Left Ear */}
      <Path d="M29 44 L25 13 C24.6 9 29.2 6.8 32.5 9.2 L52 24 Z" fill={spec.furTop} />
      <Path d="M27.2 23 L25 13 C24.8 9.6 29 7.4 32 9.4 L38.5 14.5 Z" fill={spec.earTip} />
      <Path d="M33.5 34 L32 19.5 L44.5 28 Z" fill={spec.innerEar} />

      {/* Right Ear */}
      <Path d="M91 44 L95 13 C95.4 9 90.8 6.8 87.5 9.2 L68 24 Z" fill={spec.furTop} />
      <Path d="M92.8 23 L95 13 C95.2 9.6 91 7.4 88 9.4 L81.5 14.5 Z" fill={spec.earTip} />
      <Path d="M86.5 34 L88 19.5 L75.5 28 Z" fill={spec.innerEar} />

      {/* Chubby Head */}
      <Path
        d="M23 51 C23 30 39 20 60 20 C81 20 97 30 97 51 C97 69 80 81 60 81 C40 81 23 69 23 51 Z"
        fill={`url(#${gBody})`}
      />
      <Ellipse cx="60" cy="28" rx="17" ry="5" fill="rgba(255,255,255,0.22)" />

      {/* Fluffy cream cheeks */}
      <Path
        d="M24 52 C31 47 42 50 50.5 59 C54.5 63.5 57.2 66 60 66 C62.8 66 65.5 63.5 69.5 59 C78 50 89 47 96 52 C94.8 69 78.8 81 60 81 C41.2 81 25.2 69 24 52 Z"
        fill={`url(#${gCream})`}
      />

      {/* Eyes */}
      {happy ? (
        <>
          <Path d="M39 50 Q45 43 51 50" stroke="#3B2216" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <Path d="M69 50 Q75 43 81 50" stroke="#3B2216" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <Circle cx="45" cy="49" r="6.4" fill="#3B2216" />
          <Circle cx="47.2" cy="46.4" r="2.3" fill="#FFFFFF" />
          <Circle cx="42.8" cy="51.4" r="1.1" fill="rgba(255,255,255,0.65)" />
          <Circle cx="75" cy="49" r="6.4" fill="#3B2216" />
          <Circle cx="77.2" cy="46.4" r="2.3" fill="#FFFFFF" />
          <Circle cx="72.8" cy="51.4" r="1.1" fill="rgba(255,255,255,0.65)" />
        </>
      )}

      {/* Rosy cheeks */}
      <Ellipse cx="35" cy="59" rx="6" ry="3.3" fill={spec.cheek} opacity={0.58} />
      <Ellipse cx="85" cy="59" rx="6" ry="3.3" fill={spec.cheek} opacity={0.58} />

      {/* Cute nose & smile */}
      <Ellipse cx="60" cy="61.5" rx="4.6" ry="3.2" fill="#47291A" />
      <Ellipse cx="58.8" cy="60.4" rx="1.4" ry="0.9" fill="rgba(255,255,255,0.5)" />
      <Path
        d="M53.5 67.5 Q56.8 71.2 60 68 Q63.2 71.2 66.5 67.5"
        stroke="#47291A"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
};

/**
 * Solid colored Fox-Head silhouette for the notched tracker tab fused to top of the board
 * (matching Meowdoku's colored cat-head silhouettes above the puzzle board).
 */
export const FoxSilhouetteIcon: React.FC<{
  size?: number;
  color: string;
}> = ({ size = 24, color }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Path
      d="M6.4 13.5 L4.2 3.8 C3.9 2.4 5.6 1.5 6.8 2.4 L13.4 7.8 C15 7.4 17 7.4 18.6 7.8 L25.2 2.4 C26.4 1.5 28.1 2.4 27.8 3.8 L25.6 13.5 C27.8 15.6 29.2 18.1 28.8 20.6 C28.2 24.4 22.8 28.8 16 29.5 C9.2 28.8 3.8 24.4 3.2 20.6 C2.8 18.1 4.2 15.6 6.4 13.5 Z"
      fill={color}
    />
  </Svg>
);

/**
 * Golden Acorn/Berry Treat life icon (Foxdoku's equivalent of Meowdoku's 3 golden fish crackers).
 */
export const TreatLifeIcon: React.FC<{
  size?: number;
  filled?: boolean;
}> = ({ size = 24, filled = true }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Defs>
      <LinearGradient id="treatGold" x1="0.2" y1="0" x2="0.8" y2="1">
        <Stop offset="0" stopColor="#FFD25A" />
        <Stop offset="1" stopColor="#ED941A" />
      </LinearGradient>
    </Defs>
    {/* Stem */}
    <Path
      d="M14 4.5 C14.5 2.5 16.5 2.5 17 3.8"
      stroke={filled ? '#9C5C24' : '#CFC2B8'}
      strokeWidth="2.2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Acorn cap */}
    <Path
      d="M6.5 11.5 C6.5 7.5 10 5.5 14 5.5 C18 5.5 21.5 7.5 21.5 11.5 C21.5 12.6 20.7 13.2 19.6 13.2 H8.4 C7.3 13.2 6.5 12.6 6.5 11.5 Z"
      fill={filled ? '#C97222' : '#DDD2C9'}
    />
    {/* Glossy golden nut body */}
    <Path
      d="M8 13 H20 C20 19.5 17 24 14 25 C11 24 8 19.5 8 13 Z"
      fill={filled ? 'url(#treatGold)' : '#EAE0D8'}
    />
    {filled && (
      <Ellipse
        cx="11.5"
        cy="17"
        rx="1.6"
        ry="3"
        rotation="-12"
        origin="11.5, 17"
        fill="rgba(255,255,255,0.52)"
      />
    )}
  </Svg>
);

/**
 * Tiny 3x3 Visual Rule Diagrams matching Meowdoku's 3-column rules strip!
 */
export const RuleMiniDiagram: React.FC<{
  kind: 'color' | 'line' | 'touch';
  size?: number;
}> = ({ kind, size = 34 }) => {
  const cells = [0, 1, 2];
  const colorMap = [
    ['#E89B3C', '#E89B3C', '#E89B3C'],
    ['#E89B3C', '#E89B3C', '#F4DC7A'],
    ['#F4DC7A', '#F4DC7A', '#F4DC7A'],
  ];
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      {cells.map((r) =>
        cells.map((c) => {
          const x = 1 + c * 11.5;
          const y = 1 + r * 11.5;
          const isFox =
            (kind === 'color' && ((r === 0 && c === 0) || (r === 2 && c === 2))) ||
            (kind !== 'color' && r === 1 && c === 1);
          const isX =
            (kind === 'color' && !isFox) ||
            (kind === 'line' && !isFox && (r === 1 || c === 1)) ||
            (kind === 'touch' && !isFox);
          const fill =
            kind === 'color'
              ? colorMap[r][c]
              : kind === 'line'
              ? r === 1 || c === 1
                ? '#E89B3C'
                : '#F4DC7A'
              : '#E89B3C';
          return (
            <React.Fragment key={`${r}-${c}`}>
              <Rect x={x} y={y} width="10.2" height="10.2" rx="2.4" fill={fill} />
              {isFox && (
                <>
                  <Circle cx={x + 5.1} cy={y + 5.6} r="3.4" fill="#FFFFFF" />
                  <Path
                    d={`M${x + 2.2} ${y + 4.4} L${x + 2.1} ${y + 1.8} L${x + 4.4} ${y + 3.4} Z`}
                    fill="#D9531E"
                  />
                  <Path
                    d={`M${x + 8} ${y + 4.4} L${x + 8.1} ${y + 1.8} L${x + 5.8} ${y + 3.4} Z`}
                    fill="#D9531E"
                  />
                  <Circle cx={x + 4} cy={y + 5.4} r="0.8" fill="#47291A" />
                  <Circle cx={x + 6.2} cy={y + 5.4} r="0.8" fill="#47291A" />
                </>
              )}
              {isX && (
                <Path
                  d={`M${x + 3} ${y + 3} L${x + 7.2} ${y + 7.2} M${x + 7.2} ${y + 3} L${x + 3} ${y + 7.2}`}
                  stroke="rgba(255,255,255,0.92)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              )}
            </React.Fragment>
          );
        })
      )}
    </Svg>
  );
};

/**
 * Glossy 3D Blue Curved Undo Arrow matching Meowdoku's 4th bottom circular button.
 */
export const GlossyUndoIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Defs>
      <LinearGradient id="undoBlue" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#4BC3FF" />
        <Stop offset="1" stopColor="#1B8CEB" />
      </LinearGradient>
    </Defs>
    <Path
      d="M13 6.5 L4.5 13.5 L13 20.5 V16 C19.2 16 22.8 18.8 23.2 24.5 C26.6 21.5 27.6 16.5 25.4 12.2 C23.3 8.4 18.8 7 13 7.5 Z"
      fill="url(#undoBlue)"
    />
  </Svg>
);

/**
 * Cute Chibi Acorn-Critter / Sweeper Icon (3rd circular action button, Clear/Sweep).
 */
export const SweepCritterIcon: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    {/* Big round ears */}
    <Circle cx="9" cy="11" r="6" fill="#A99993" />
    <Circle cx="9.4" cy="11.4" r="3.4" fill="#F5B4C2" />
    <Circle cx="27" cy="11" r="6" fill="#A99993" />
    <Circle cx="26.6" cy="11.4" r="3.4" fill="#F5B4C2" />
    {/* Soft round face */}
    <Ellipse cx="18" cy="20" rx="11.5" ry="10.2" fill="#B8AAA4" />
    <Ellipse cx="18" cy="23.5" rx="7.5" ry="5.5" fill="#EBE2DE" />
    {/* Eyes */}
    <Circle cx="13.5" cy="18.5" r="2.1" fill="#3B2A25" />
    <Circle cx="14.2" cy="17.8" r="0.7" fill="#FFFFFF" />
    <Circle cx="22.5" cy="18.5" r="2.1" fill="#3B2A25" />
    <Circle cx="23.2" cy="17.8" r="0.7" fill="#FFFFFF" />
    {/* Cute pink nose & buck tooth */}
    <Ellipse cx="18" cy="22" rx="2.4" ry="1.8" fill="#E87A96" />
    <Rect x="16.6" y="24.2" width="2.8" height="2.4" rx="0.8" fill="#FFFFFF" />
  </Svg>
);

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
export const TileXMark: React.FC<{
  size?: number;
  manual?: boolean;
  error?: boolean;
}> = ({ size = 22, manual = true, error = false }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M5.4 5.4 L18.6 18.6 M18.6 5.4 L5.4 18.6"
      stroke={error ? '#FF6B35' : manual ? '#FFFFFF' : 'rgba(255, 255, 255, 0.85)'}
      strokeWidth={error ? '5.4' : manual ? '5.2' : '4.5'}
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
