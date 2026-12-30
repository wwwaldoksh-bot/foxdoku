import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PALETTE } from '../theme/palette';
import { FoxIcon, HeartIcon, LightbulbIcon } from './Icons';

type HowToPlayModalProps = {
  visible: boolean;
  onClose: () => void;
};

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  visible,
  onClose,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <FoxIcon size={40} />
            <View style={styles.headerText}>
              <Text style={styles.title}>How to Play</Text>
              <Text style={styles.subtitle}>
                Pure logic. Zero guessing. Find every fox!
              </Text>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.ruleBox}>
              <View style={[styles.ruleTile, { backgroundColor: '#95D16B' }]}>
                <Text style={styles.ruleTileNum}>1</Text>
              </View>
              <View style={styles.ruleBody}>
                <Text style={styles.ruleTitle}>1 Fox per color</Text>
                <Text style={styles.ruleDesc}>
                  Every colored region holds exactly{' '}
                  <Text style={styles.bold}>one fox</Text>.
                </Text>
              </View>
            </View>

            <View style={styles.ruleBox}>
              <View style={[styles.ruleTile, { backgroundColor: '#FBC41E' }]}>
                <Text style={styles.ruleTileNum}>2</Text>
              </View>
              <View style={styles.ruleBody}>
                <Text style={styles.ruleTitle}>1 Fox per column & row</Text>
                <Text style={styles.ruleDesc}>
                  No two foxes can share the same{' '}
                  <Text style={styles.bold}>row</Text> or{' '}
                  <Text style={styles.bold}>column</Text>.
                </Text>
              </View>
            </View>

            <View style={styles.ruleBox}>
              <View style={[styles.ruleTile, { backgroundColor: '#CD4B7D' }]}>
                <Text style={styles.ruleTileNum}>3</Text>
              </View>
              <View style={styles.ruleBody}>
                <Text style={styles.ruleTitle}>Foxes cannot touch</Text>
                <Text style={styles.ruleDesc}>
                  Foxes need personal space! They cannot touch in any adjacent
                  square—not even <Text style={styles.bold}>diagonally</Text>.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.controlItemRow}>
              <View style={styles.miniBadge}>
                <Text style={styles.miniBadgeX}>✕</Text>
              </View>
              <Text style={styles.controlText}>
                <Text style={styles.bold}>Tap or slide</Text> to cross out
                squares where a fox cannot sit.
              </Text>
            </View>

            <View style={styles.controlItemRow}>
              <FoxIcon size={26} />
              <Text style={styles.controlText}>
                <Text style={styles.bold}>Double-tap</Text> a square to place a
                Fox! Mark <Text style={styles.bold}>✕</Text> yourself to deduce
                every remaining territory.
              </Text>
            </View>

            <View style={styles.controlItemRow}>
              <HeartIcon size={22} filled />
              <Text style={styles.controlText}>
                <Text style={styles.bold}>3 Hearts:</Text> Wrong placements cost
                1 heart—use logic, not luck!
              </Text>
            </View>

            <View style={styles.controlItemRow}>
              <LightbulbIcon size={24} />
              <Text style={styles.controlText}>
                <Text style={styles.bold}>Hint & Locate:</Text> Stuck? Tap Hint
                for a logical deduction or Locate to reveal a fox.
              </Text>
            </View>
          </ScrollView>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={onClose}
          >
            <Text style={styles.buttonText}>Got It — Let’s Play!</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(71, 41, 26, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '88%',
    backgroundColor: PALETTE.surface,
    borderRadius: 28,
    padding: 22,
    shadowColor: '#5C3A28',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: PALETTE.ink,
  },
  subtitle: {
    fontSize: 13,
    color: PALETTE.inkMuted,
    marginTop: 1,
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: 6,
  },
  ruleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.bg,
    borderRadius: 16,
    padding: 12,
    marginBottom: 9,
    gap: 12,
  },
  ruleTile: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleTileNum: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  ruleBody: {
    flex: 1,
  },
  ruleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: PALETTE.ink,
  },
  ruleDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: PALETTE.inkSoft,
    marginTop: 1,
  },
  bold: {
    fontWeight: '800',
    color: PALETTE.ink,
  },
  divider: {
    height: 1,
    backgroundColor: PALETTE.border,
    marginVertical: 11,
  },
  controlItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 9,
  },
  miniBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#5CAEE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBadgeX: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  controlText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 17.5,
    color: PALETTE.inkSoft,
  },
  button: {
    marginTop: 12,
    backgroundColor: PALETTE.foxOrange,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.foxOrangeShadow,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ translateY: 1 }],
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },
});
