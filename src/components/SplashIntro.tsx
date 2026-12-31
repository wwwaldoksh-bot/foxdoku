import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../theme/themes';
import { FoxdokuLogo, FoxIcon, FoxSilhouetteIcon } from './Icons';

type SplashIntroProps = {
  theme: AppTheme;
  onFinish: () => void;
};

const QUOTES = [
  {
    text: '“Many of life’s failures are people who did not realize how close they were to success when they gave up.”',
    author: '— Thomas A. Edison',
  },
  {
    text: '“Happiness is not something you postpone for the future; it is something you design for the present.”',
    author: '— Jim Rohn',
  },
  {
    text: '“Patience and clarity turn the trickiest grid into a calm garden.”',
    author: '— Autumn Proverb',
  },
];

export const SplashIntro: React.FC<SplashIntroProps> = ({ theme, onFinish }) => {
  const [stage, setStage] = useState<'studio' | 'quote'>('studio');
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const barWidthRef = useRef(260);
  const [barWidth, setBarWidth] = useState(260);

  useEffect(() => {
    if (stage === 'studio') {
      const t = setTimeout(() => setStage('quote'), 1050);
      return () => clearTimeout(t);
    }
    const anim = Animated.timing(progressAnim, {
      toValue: 1,
      duration: 1400,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (finished) onFinish();
    });
    return () => anim.stop();
  }, [onFinish, progressAnim, stage]);

  const fillWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, barWidth],
  });

  const foxLeft = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [4, Math.max(4, barWidth - 36)],
  });

  if (stage === 'studio') {
    return (
      <Pressable
        style={[styles.studioRoot, { backgroundColor: theme.bg }]}
        onPress={onFinish}
      >
        <View style={styles.studioRow}>
          <FoxSilhouetteIcon size={36} color="#9A6B5C" />
          <Text style={styles.studioTitle}>Foxever</Text>
        </View>
        <Text style={styles.studioSub}>Games</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={[styles.root, { backgroundColor: theme.bg }]}
      onPress={onFinish}
    >
      <View style={styles.quoteBlock}>
        <Text style={[styles.quoteText, { color: theme.ink }]}>{quote.text}</Text>
        <Text style={[styles.quoteAuthor, { color: theme.inkSoft }]}>
          {quote.author}
        </Text>
      </View>

      <View style={styles.bottomBlock}>
        <View
          style={styles.barWrap}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && w !== barWidthRef.current) {
              barWidthRef.current = w;
              setBarWidth(w);
            }
          }}
        >
          <Animated.View style={[styles.foxRider, { left: foxLeft }]}>
            <FoxIcon size={34} />
          </Animated.View>
          <View style={[styles.barTrack, { backgroundColor: theme.border }]}>
            <Animated.View
              style={[
                styles.barFill,
                { width: fillWidth, backgroundColor: theme.foxOrange },
              ]}
            />
          </View>
        </View>

        <View style={styles.logoWrap}>
          <FoxdokuLogo width={148} dark={theme.isDark} />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  studioRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  studioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  studioTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#9A6B5C',
    letterSpacing: -0.5,
  },
  studioSub: {
    fontSize: 16,
    fontWeight: '800',
    color: '#B08678',
    letterSpacing: 2,
    marginTop: 2,
  },
  root: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 96,
    paddingBottom: 56,
  },
  quoteBlock: {
    width: '100%',
    maxWidth: 360,
  },
  quoteText: {
    fontSize: 27,
    fontWeight: '900',
    lineHeight: 37,
    letterSpacing: -0.3,
  },
  quoteAuthor: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'right',
    marginTop: 14,
  },
  bottomBlock: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  barWrap: {
    width: '100%',
    paddingTop: 34,
    marginBottom: 26,
    position: 'relative',
  },
  foxRider: {
    position: 'absolute',
    top: 2,
    zIndex: 2,
  },
  barTrack: {
    width: '100%',
    height: 11,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  logoWrap: {
    alignItems: 'center',
  },
});
