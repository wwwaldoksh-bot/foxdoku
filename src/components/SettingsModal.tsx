import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppTheme, FoxSkinId } from '../theme/themes';
import { InputMode } from './PuzzleBoard';

type SettingsModalProps = {
  visible: boolean;
  theme: AppTheme;
  foxSkin: FoxSkinId;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  autoX: boolean;
  crosshairHighlight: boolean;
  colorBlindMode: boolean;
  inputMode?: InputMode;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onToggleAutoX: () => void;
  onToggleCrosshair: () => void;
  onToggleColorBlind: () => void;
  onToggleInputMode?: () => void;
  onOpenThemes: () => void;
  onOpenHowToPlay: () => void;
  onRestart?: () => void;
  onClose: () => void;
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  theme,
  soundEnabled,
  voiceEnabled,
  musicEnabled,
  autoX,
  crosshairHighlight,
  colorBlindMode,
  inputMode,
  onToggleSound,
  onToggleVoice,
  onToggleMusic,
  onToggleAutoX,
  onToggleCrosshair,
  onToggleColorBlind,
  onToggleInputMode,
  onOpenThemes,
  onOpenHowToPlay,
  onRestart,
  onClose,
}) => {
  const renderOnOffPill = (active: boolean) => (
    <View
      style={[
        styles.miniSwitch,
        { backgroundColor: active ? theme.greenAccent : '#D5C7BC' },
      ]}
    >
      {active && <Text style={styles.miniSwitchLabel}>ON</Text>}
      <View style={styles.miniThumb} />
      {!active && <Text style={styles.miniSwitchLabelOff}>OFF</Text>}
    </View>
  );

  const renderTileCard = (
    emoji: string,
    label: string,
    active: boolean,
    onPress: () => void
  ) => (
    <Pressable
      style={({ pressed }) => [
        styles.iconTile,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityLabel={label}
    >
      <Text style={styles.iconTileEmoji}>{emoji}</Text>
      {renderOnOffPill(active)}
    </Pressable>
  );

  const renderRowSwitch = (
    title: string,
    subtitle: string,
    active: boolean,
    onPress: () => void
  ) => (
    <Pressable
      style={({ pressed }) => [
        styles.pillRow,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.pillRowText}>
        <Text style={[styles.pillRowTitle, { color: theme.ink }]}>{title}</Text>
        <Text style={[styles.pillRowSub, { color: theme.inkMuted }]}>{subtitle}</Text>
      </View>
      {renderOnOffPill(active)}
    </Pressable>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.card, { backgroundColor: theme.surface }]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Warm cream header band matching Meowdoku Settings */}
          <View style={[styles.headerBand, { backgroundColor: theme.bg }]}>
            <View style={{ width: 32 }} />
            <Text style={[styles.title, { color: theme.ink }]}>Settings</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Close Settings"
            >
              <Text style={[styles.closeText, { color: theme.inkSoft }]}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            {/* 4-Card Icon Toggle Row matching Meowdoku: Music, SFX, Spoken Voice, Patterns */}
            <View style={styles.iconRow}>
              {renderTileCard('🎵', 'Zen Music', musicEnabled, onToggleMusic)}
              {renderTileCard('🔊', 'Fox SFX', soundEnabled, onToggleSound)}
              {renderTileCard('🗣️', 'Voice Praise', voiceEnabled, onToggleVoice)}
              {renderTileCard('🧩', 'Patterns', colorBlindMode, onToggleColorBlind)}
            </View>

            <View style={styles.rowsStack}>
              {renderRowSwitch(
                'Pattern Mode',
                'Distinct shapes (● ▲ ■ ★) on every color',
                colorBlindMode,
                onToggleColorBlind
              )}
              {renderRowSwitch(
                'Row & Column Focus',
                'Subtle glow along tapped row & col (no auto-X)',
                crosshairHighlight,
                onToggleCrosshair
              )}
              {renderRowSwitch(
                'Auto-X Assist',
                'Optional: auto-cross around placed foxes',
                autoX,
                onToggleAutoX
              )}
              {onToggleInputMode && inputMode !== undefined &&
                renderRowSwitch(
                  '1-Tap Fox Mode',
                  inputMode === 'fox'
                    ? 'Single tap places Fox'
                    : 'Classic: Tap X, Double-tap Fox',
                  inputMode === 'fox',
                  onToggleInputMode
                )}
            </View>

            {/* Reference Outline Pill + Glossy Orange Action Pill */}
            <View style={styles.actionsStack}>
              <Pressable
                style={({ pressed }) => [
                  styles.outlinePillBtn,
                  { borderColor: theme.foxOrange, backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  onClose();
                  onOpenThemes();
                }}
              >
                <Text style={[styles.outlinePillText, { color: theme.foxOrange }]}>
                  🎨 Themes & Fox Skins
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.outlinePillBtn,
                  { borderColor: theme.border, backgroundColor: theme.bg },
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  onClose();
                  onOpenHowToPlay();
                }}
              >
                <Text style={[styles.outlinePillText, { color: theme.ink }]}>
                  How to Play
                </Text>
              </Pressable>

              {onRestart && (
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryOrangePill,
                    { backgroundColor: theme.foxOrange },
                    pressed && styles.pressed,
                  ]}
                  onPress={() => {
                    onClose();
                    onRestart();
                  }}
                >
                  <Text style={styles.primaryOrangeText}>Restart</Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(34, 22, 16, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 368,
    maxHeight: '88%',
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#1E1410',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 30,
    elevation: 10,
  },
  headerBand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 20,
    fontWeight: '800',
  },
  body: {
    padding: 18,
    gap: 14,
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconTile: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: 8,
  },
  iconTileEmoji: {
    fontSize: 24,
  },
  miniSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 52,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 4,
  },
  miniSwitchLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    marginLeft: 2,
  },
  miniSwitchLabelOff: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    marginRight: 2,
  },
  miniThumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  rowsStack: {
    gap: 9,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  pillRowText: {
    flex: 1,
  },
  pillRowTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  pillRowSub: {
    fontSize: 11,
    marginTop: 1,
    fontWeight: '600',
  },
  actionsStack: {
    gap: 10,
    marginTop: 4,
  },
  outlinePillBtn: {
    borderRadius: 999,
    borderWidth: 1.8,
    paddingVertical: 13,
    alignItems: 'center',
  },
  outlinePillText: {
    fontSize: 16,
    fontWeight: '800',
  },
  primaryOrangePill: {
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#F49422',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryOrangeText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
