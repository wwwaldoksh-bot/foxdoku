import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../theme/themes';
import { FoxdokuLogo, FoxIcon } from './Icons';

type SplashIntroProps = {
  theme: AppTheme;
  onFinish: () => void;
};

const QUOTES = [
  {
    text: '“Happiness is not something you postpone for the future; it is something you design for the present.”',
    author: '— Jim Rohn',
  },
  {
    text: '“Quiet logic clears the mind, one thoughtful step at a time.”',
    author: '— Foxdoku Zen',
  },
  {
    text: '“Patience and clarity turn the trickiest grid into a calm garden.”',
    author: '— Autumn Proverb',
  },
  {
    text: '“The little things? The little moments? They aren’t little.”',
    author: '— Jon Kabat-Zinn',
  },
];

export const SplashIntro: React.FC<SplashIntroProps> = ({ theme, onFinish }) => {
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const barWidthRef = useRef(260);
  const [barWidth, setBarWidth] = useState(260);

  useEffect(() => {
    const anim = Animated.timing(progressAnim, {
      toValue: 1,
      duration: 1450,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (finished) onFinish();
    });
    return () => anim.stop();
  }, [onFinish, progressAnim]);

  const fillWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, barWidth],
  });

  const foxLeft = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [4, Math.max(4, barWidth - 36)],
  });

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
