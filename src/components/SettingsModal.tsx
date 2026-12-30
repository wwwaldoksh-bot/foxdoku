import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppTheme, FoxSkinId } from '../theme/themes';
import { InputMode } from './PuzzleBoard';
import { FoxIcon } from './Icons';

type SettingsModalProps = {
  visible: boolean;
  theme: AppTheme;
  foxSkin: FoxSkinId;
  soundEnabled: boolean;
  musicEnabled: boolean;
  autoX: boolean;
  crosshairHighlight: boolean;
  colorBlindMode: boolean;
  inputMode?: InputMode;
  onToggleSound: () => void;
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
  foxSkin,
  soundEnabled,
  musicEnabled,
  autoX,
  crosshairHighlight,
  colorBlindMode,
  inputMode,
  onToggleSound,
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
  const renderToggle = (on: boolean) => (
    <View
      style={[
        styles.toggle,
        { backgroundColor: on ? theme.greenAccent : '#CFC3B8' },
      ]}
    >
      <View style={[styles.knob, on && styles.knobOn]} />
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <FoxIcon size={34} skin={foxSkin} />
            <Text style={[styles.title, { color: theme.ink }]}>Settings</Text>
            <Pressable
              style={[styles.closeCircle, { backgroundColor: theme.bg }]}
              onPress={onClose}
            >
              <Text style={[styles.closeText, { color: theme.inkSoft }]}>✕</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            <View style={styles.list}>
              <Pressable
                style={[styles.row, { backgroundColor: theme.bg }]}
                onPress={onToggleSound}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.ink }]}>
                    Fox Voices & SFX
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.inkMuted }]}>
                    Playful fox yips, giggles & clicks
                  </Text>
                </View>
                {renderToggle(soundEnabled)}
              </Pressable>

              <Pressable
                style={[styles.row, { backgroundColor: theme.bg }]}
                onPress={onToggleMusic}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.ink }]}>
                    Zen Koto Music
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.inkMuted }]}>
                    Soft ambient Japanese melody
                  </Text>
                </View>
                {renderToggle(musicEnabled)}
              </Pressable>

              <Pressable
                style={[styles.row, { backgroundColor: theme.bg }]}
                onPress={onToggleCrosshair}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.ink }]}>
                    Row & Column Focus
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.inkMuted }]}>
                    Softly highlights tapped row & col (no auto-X)
                  </Text>
                </View>
                {renderToggle(crosshairHighlight)}
              </Pressable>

              <Pressable
                style={[styles.row, { backgroundColor: theme.bg }]}
                onPress={onToggleAutoX}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.ink }]}>
                    Auto-X Assist
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.inkMuted }]}>
                    Optional: auto-mark X around placed foxes
                  </Text>
                </View>
                {renderToggle(autoX)}
              </Pressable>

              <Pressable
                style={[styles.row, { backgroundColor: theme.bg }]}
                onPress={onToggleColorBlind}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.ink }]}>
                    Color-Blind Symbols
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.inkMuted }]}>
                    Distinct shape markers per color
                  </Text>
                </View>
                {renderToggle(colorBlindMode)}
              </Pressable>

              {inputMode !== undefined && onToggleInputMode && (
                <Pressable
                  style={[styles.row, { backgroundColor: theme.bg }]}
                  onPress={onToggleInputMode}
                >
                  <View style={styles.rowText}>
                    <Text style={[styles.rowTitle, { color: theme.ink }]}>
                      1-Tap Fox Placement
                    </Text>
                    <Text style={[styles.rowSub, { color: theme.inkMuted }]}>
                      {inputMode === 'fox'
                        ? 'Single tap places a Fox directly'
                        : 'Classic: Tap X, Double-tap Fox'}
                    </Text>
                  </View>
                  {renderToggle(inputMode === 'fox')}
                </Pressable>
              )}
            </View>

            <View style={styles.actions}>
              <Pressable
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { backgroundColor: theme.bg },
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  onClose();
                  onOpenThemes();
                }}
              >
                <Text style={[styles.secondaryBtnText, { color: theme.ink }]}>
                  🎨 Themes & Fox Skins
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { backgroundColor: theme.bg },
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  onClose();
                  onOpenHowToPlay();
                }}
              >
                <Text style={[styles.secondaryBtnText, { color: theme.ink }]}>
                  How to Play
                </Text>
              </Pressable>

              {onRestart && (
                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    { backgroundColor: theme.heartRedSoft },
                    pressed && styles.pressed,
                  ]}
                  onPress={() => {
                    onClose();
                    onRestart();
                  }}
                >
                  <Text
                    style={[
                      styles.secondaryBtnText,
                      { color: theme.heartRed },
                    ]}
                  >
                    Restart Level
                  </Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 20, 16, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '88%',
    borderRadius: 28,
    padding: 20,
    shadowColor: '#2B211C',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '900',
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scroll: {
    flexGrow: 0,
  },
  list: {
    gap: 9,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  rowText: {
    flex: 1,
    paddingRight: 10,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  rowSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  toggle: {
    width: 46,
    height: 26,
    borderRadius: 13,
    padding: 3,
    justifyContent: 'center',
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  knobOn: {
    alignSelf: 'flex-end',
  },
  actions: {
    gap: 8,
    paddingBottom: 2,
  },
  secondaryBtn: {
    paddingVertical: 12.5,
    borderRadius: 16,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.85,
  },
});
