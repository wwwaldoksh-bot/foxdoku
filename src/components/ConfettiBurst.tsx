import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

type ConfettiBurstProps = {
  active: boolean;
  symbols?: readonly string[];
};

const DEFAULT_SYMBOLS = ['🍁', '🍂', '✨', '⭐', '🦊', '🌸'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  active,
  symbols = DEFAULT_SYMBOLS,
}) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        id: idx,
        leftPct: 5 + ((idx * 37) % 90),
        delay: (idx % 6) * 110,
        duration: 1800 + (idx % 5) * 260,
        drift: ((idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 12)),
        symbol: symbols[idx % symbols.length],
        size: 16 + (idx % 3) * 5,
      })),
    [symbols]
  );

  const anims = useRef(particles.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (!active) {
      anims.forEach((a) => a.setValue(0));
      return;
    }
    const runners = particles.map((p, idx) => {
      anims[idx].setValue(0);
      return Animated.sequence([
        Animated.delay(p.delay),
        Animated.timing(anims[idx], {
          toValue: 1,
          duration: p.duration,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]);
    });
    Animated.parallel(runners).start();
  }, [active, anims, particles]);

  if (!active) return null;

  return (
    <View pointerEvents="none" style={styles.container}>
      {particles.map((p, idx) => {
        const translateY = anims[idx].interpolate({
          inputRange: [0, 1],
          outputRange: [-30, 620],
        });
        const translateX = anims[idx].interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, p.drift, p.drift * 0.4],
        });
        const rotate = anims[idx].interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${p.drift > 0 ? 280 : -280}deg`],
        });
        const opacity = anims[idx].interpolate({
          inputRange: [0, 0.1, 0.8, 1],
          outputRange: [0, 1, 1, 0],
        });

        return (
          <Animated.View
            key={p.id}
            style={[
              styles.particle,
              {
                left: `${p.leftPct}%`,
                opacity,
                transform: [{ translateY }, { translateX }, { rotate }],
              },
            ]}
          >
            <Text style={{ fontSize: p.size }}>{p.symbol}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 40,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
    top: 0,
  },
});
