import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppTheme, FoxSkinId } from '../theme/themes';
import { InputMode } from './PuzzleBoard';

type SettingsModalProps = {
  visible: boolean;
  theme: AppTheme;
  foxSkin: FoxSkinId;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled?: boolean;
  autoX: boolean;
  crosshairHighlight: boolean;
  colorBlindMode: boolean;
  inputMode?: InputMode;
  showCoordinates?: boolean;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onToggleHaptics?: () => void;
  onToggleAutoX: () => void;
  onToggleCrosshair: () => void;
  onToggleColorBlind: () => void;
  onToggleInputMode?: () => void;
  onToggleCoordinates?: () => void;
  onOpenThemes: () => void;
  onOpenHowToPlay: () => void;
  onRestart?: () => void;
  onClose: () => void;
};

type LegalDoc = 'licenses' | 'terms' | 'privacy' | null;

const LEGAL_DOCS: Record<Exclude<LegalDoc, null>, { title: string; body: string }> = {
  licenses: {
    title: 'Open Source Licenses',
    body:
      'Foxdoku is built with open-source libraries including:\n\n' +
      '• React & React Native (MIT License)\n' +
      '• Expo SDK, expo-audio, expo-haptics, expo-splash-screen (MIT License)\n' +
      '• react-native-svg (MIT License)\n' +
      '• @react-native-async-storage/async-storage (MIT License)\n' +
      '• react-native-safe-area-context (MIT License)\n\n' +
      'All game logic, artwork, puzzles, and sound design in Foxdoku are original.',
  },
  terms: {
    title: 'Terms of Service',
    body:
      'Foxdoku is provided for personal, non-commercial entertainment. ' +
      'All puzzles run 100% offline with zero ads and zero mandatory accounts. ' +
      'Your progress is stored locally on your device.',
  },
  privacy: {
    title: 'Privacy Policy',
    body:
      'Foxdoku collects ZERO personal data.\n\n' +
      '• No ads, no third-party tracking SDKs, no analytics.\n' +
      '• No microphone, camera, or location permissions.\n' +
      '• All game progress, streaks, and settings stay privately on your device.',
  },
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  theme,
  soundEnabled,
  voiceEnabled,
  musicEnabled,
  hapticsEnabled = true,
  autoX,
  crosshairHighlight,
  colorBlindMode,
  inputMode,
  showCoordinates,
  onToggleSound,
  onToggleVoice,
  onToggleMusic,
  onToggleHaptics,
  onToggleAutoX,
  onToggleCrosshair,
  onToggleColorBlind,
  onToggleInputMode,
  onToggleCoordinates,
  onOpenThemes,
  onOpenHowToPlay,
  onRestart,
  onClose,
}) => {
  const [legalDoc, setLegalDoc] = useState<LegalDoc>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const isHomeSettings = !onRestart;

  const handleShareApp = async () => {
    const message =
      '🦊 Try Foxdoku — a cozy, pure-logic puzzle game! Place 1 Fox per color, row & column without touching. Zero ads, 100% offline!';
    if (Platform.OS === 'web') {
      try {
        await navigator.clipboard?.writeText(message);
      } catch {
        // ignore
      }
      return;
    }
    try {
      await Share.share({ message });
    } catch {
      // user dismissed
    }
  };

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
          {/* Warm cream header band matching reference Settings */}
          <View style={[styles.headerBand, { backgroundColor: theme.bg }]}>
            <View style={{ width: 32 }} />
            <Text style={[styles.title, { color: theme.ink }]}>
              {legalDoc ? LEGAL_DOCS[legalDoc].title : 'Settings'}
            </Text>
            <Pressable
              style={styles.closeBtn}
              onPress={() => (legalDoc ? setLegalDoc(null) : onClose())}
              accessibilityLabel="Close Settings"
            >
              <Text style={[styles.closeText, { color: theme.inkSoft }]}>✕</Text>
            </Pressable>
          </View>

          {legalDoc ? (
            <ScrollView
              contentContainerStyle={styles.body}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.legalBodyText, { color: theme.inkSoft }]}>
                {LEGAL_DOCS[legalDoc].body}
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.outlinePillBtn,
                  { borderColor: '#B86E2E', backgroundColor: theme.surface },
                  pressed && styles.pressed,
                ]}
                onPress={() => setLegalDoc(null)}
              >
                <Text style={[styles.outlinePillText, { color: '#B86E2E' }]}>
                  Back to Settings
                </Text>
              </Pressable>
            </ScrollView>
          ) : (
            <ScrollView
              contentContainerStyle={styles.body}
              showsVerticalScrollIndicator={false}
            >
              {/* Exact 4-Card Icon Toggle Row: Music, SFX, Voice, Haptics/Patterns */}
              <View style={styles.iconRow}>
                {renderTileCard('🎵', 'Piano Music', musicEnabled, onToggleMusic)}
                {renderTileCard('🔊', 'Fox SFX', soundEnabled, onToggleSound)}
                {renderTileCard('🗣️', 'Voice Praise', voiceEnabled, onToggleVoice)}
                {onToggleHaptics
                  ? renderTileCard('📳', 'Haptics', hapticsEnabled, onToggleHaptics)
                  : renderTileCard('🧩', 'Patterns', colorBlindMode, onToggleColorBlind)}
              </View>

              {isHomeSettings ? (
                <>
                  {/* Grouped Clean Action Card matching reference screenshot! */}
                  <View
                    style={[
                      styles.groupedCard,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  >
                    <Pressable
                      style={({ pressed }) => [
                        styles.groupedRow,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        setSavedNotice(true);
                        setTimeout(() => setSavedNotice(false), 2000);
                      }}
                    >
                      <Text style={styles.groupedIcon}>💾</Text>
                      <Text style={[styles.groupedLabel, { color: theme.ink }]}>
                        {savedNotice
                          ? 'Progress Saved Automatically ✓'
                          : 'Save your progress'}
                      </Text>
                      <View style={[styles.chevCircle, { backgroundColor: theme.inkMuted }]}>
                        <Text style={styles.chevText}>›</Text>
                      </View>
                    </Pressable>

                    <View style={[styles.hairline, { backgroundColor: theme.border }]} />

                    <Pressable
                      style={({ pressed }) => [
                        styles.groupedRow,
                        pressed && styles.pressed,
                      ]}
                      onPress={handleShareApp}
                    >
                      <Text style={styles.groupedIcon}>📤</Text>
                      <Text style={[styles.groupedLabel, { color: theme.ink }]}>
                        Share with Friends
                      </Text>
                      <View style={[styles.chevCircle, { backgroundColor: theme.inkMuted }]}>
                        <Text style={styles.chevText}>›</Text>
                      </View>
                    </Pressable>
                  </View>

                  {/* Twin Large Warm-Brown Outlined Pill Buttons (exact reference style!) */}
                  <View style={styles.actionsStack}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.outlinePillBtn,
                        { borderColor: '#C2742E', backgroundColor: theme.surface },
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        onClose();
                        onOpenThemes();
                      }}
                    >
                      <Text style={[styles.outlinePillText, { color: '#C2742E' }]}>
                        Themes & Fox Skins
                      </Text>
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        styles.outlinePillBtn,
                        { borderColor: '#C2742E', backgroundColor: theme.surface },
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        onClose();
                        onOpenHowToPlay();
                      }}
                    >
                      <Text style={[styles.outlinePillText, { color: '#C2742E' }]}>
                        How to Play
                      </Text>
                    </Pressable>
                  </View>

                  {/* Clean Legal Links & Version Footer (matching reference!) */}
                  <View style={styles.legalFooter}>
                    <Pressable onPress={() => setLegalDoc('licenses')}>
                      <Text style={[styles.legalLink, { color: theme.inkSoft }]}>
                        Open Source Licenses
                      </Text>
                    </Pressable>
                    <View style={styles.legalLinkRow}>
                      <Pressable onPress={() => setLegalDoc('terms')}>
                        <Text style={[styles.legalLink, { color: theme.inkSoft }]}>
                          Terms of Service
                        </Text>
                      </Pressable>
                      <Pressable onPress={() => setLegalDoc('privacy')}>
                        <Text style={[styles.legalLink, { color: theme.inkSoft }]}>
                          Privacy Policy
                        </Text>
                      </Pressable>
                    </View>
                    <Text style={[styles.versionText, { color: theme.inkMuted }]}>
                      Version 1.0.0
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  {/* In-Game Gameplay Settings */}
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
                    {onToggleInputMode &&
                      inputMode !== undefined &&
                      renderRowSwitch(
                        '1-Tap Fox Mode',
                        inputMode === 'fox'
                          ? 'Single tap places Fox'
                          : 'Classic: Tap X, Double-tap Fox',
                        inputMode === 'fox',
                        onToggleInputMode
                      )}
                    {onToggleCoordinates &&
                      showCoordinates !== undefined &&
                      renderRowSwitch(
                        'Board Coordinates (A1)',
                        'Show A–J & 1–10 grid labels around the board',
                        showCoordinates,
                        onToggleCoordinates
                      )}
                  </View>

                  <View style={styles.actionsStack}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.outlinePillBtn,
                        { borderColor: '#C2742E', backgroundColor: theme.surface },
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        onClose();
                        onOpenThemes();
                      }}
                    >
                      <Text style={[styles.outlinePillText, { color: '#C2742E' }]}>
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
                </>
              )}
            </ScrollView>
          )}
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
  groupedCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  groupedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  groupedIcon: {
    fontSize: 18,
  },
  groupedLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '800',
  },
  chevCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 18,
  },
  hairline: {
    height: 1,
    marginHorizontal: 14,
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
    marginTop: 2,
  },
  outlinePillBtn: {
    borderRadius: 999,
    borderWidth: 1.8,
    paddingVertical: 13,
    alignItems: 'center',
  },
  outlinePillText: {
    fontSize: 17,
    fontWeight: '900',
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
  legalFooter: {
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  legalLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  legalLink: {
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  legalBodyText: {
    fontSize: 13.5,
    lineHeight: 21,
    fontWeight: '600',
  },
  versionText: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 4,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
