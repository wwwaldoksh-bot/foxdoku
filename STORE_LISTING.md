# Foxdoku — App Store & Google Play Listing Kit

Ready-to-paste metadata, keywords, and release checklist for publishing **Foxdoku** to Google Play and the Apple App Store.

---

## 1. App Identity

- **App Name (max 30 chars):** `Foxdoku: Fox Logic Puzzle`
- **Short Subtitle (Apple, max 30 chars):** `Cozy Daily Brain Teaser`
- **Short Description (Google Play, max 80 chars):**
  `Place 1 fox per color, row & column—never touching! Cozy offline logic puzzles.`
- **Package / Bundle ID:** `com.foxdoku.app`
- **Primary Category:** Games → Puzzle
- **Secondary Category:** Games → Board / Brain Training
- **Content Rating:** Everyone / 4+ (Zero violence, zero ads, zero tracking)

---

## 2. Full Store Description (EN — Global Market)

Meet **Foxdoku**, a cozy, pure-logic puzzle game inspired by Star Battle and Queens puzzles—reimagined with charming foxes, warm seasonal art, and zero guesswork!

Every single puzzle is mathematically guaranteed to have **one unique solution** solvable through crisp deduction alone.

### Three Simple Rules. Endless Depth.
1. **1 Fox per Color:** Every colored territory holds exactly one fox.
2. **1 Fox per Row & Column:** No two foxes can share the same horizontal row or vertical column.
3. **Foxes Cannot Touch:** Foxes need space—no two foxes may touch horizontally, vertically, or **diagonally**.

### Why You’ll Love Foxdoku
- **Pure Manual Challenge:** Mark `X` tiles by tapping or sliding, double-tap to place a Fox, and solve every grid using your own logic (optional Auto-X Assist is OFF by default in Settings).
- **60-Level Journey Chapters & Endless Mode:** Travel from 5×5 Maple Grove boards up to 10×10 Zen Summit grids—and replay any unlocked level to beat your personal best time.
- **Daily Sanctuary Calendar:** A brand-new deterministic puzzle every single day, complete with streaks, monthly crown progress, and past-day catch-up.
- **Mystery (`?`) Fog Tiles:** Uncover hidden territory colors by probing nearby squares for an extra layer of strategy.
- **Smart Logic Hints:** Never get stuck—the Hint bulb explains *why* a move works using real deductive techniques instead of spoiling the board.
- **4 Seasonal Themes & Unlockable Fox Skins:** Switch between Cozy Autumn, Starlit Night (Dark Mode), Arctic Snow, and Sakura Bloom—plus distinct Color-Blind corner symbols (`● ▲ ■ ★`).
- **Playful Fox Voices & Zen Koto Music:** Delightful custom fox yips, victory giggles, and an optional calming Japanese Koto soundscape.
- **12 Achievements & Spoiler-Free Share Cards:** Collect badges and share your Wordle-style emoji grid with friends without spoiling where the foxes hide.
- **Auto-Save & 100% Offline:** Pick up any in-progress board right where you left off—no internet required, no intrusive ads.

---

## 3. ASO Keywords (Apple App Store — 100 chars max)

`logic puzzle,queens,star battle,sudoku,fox,brain teaser,daily puzzle,offline game,cozy,nonogram`

---

## 4. What’s New (v1.0.0)

- Launch release with 6 Journey Chapters (5×5 to 10×10), endless progression, and Mystery (`?`) Fog boards.
- Daily Sanctuary Calendar with streaks, past-day replay, stats, and 12 unlockable Badges.
- 4 seasonal themes (including Dark Mode), 4 fox skins, and Color-Blind symbols.
- Custom fox vocal sound effects, optional Zen Koto music, subtle Row & Column Focus, Auto-Save/Resume, and spoiler-free Result Share Cards.

---

## 5. Screenshot Checklist (Phone 6.7" & 6.5")

1. **Hero Gameplay (`6×6` Autumn Theme):** Mid-solve board showing colorful territories, crisp white `X` marks, cute foxes, and the 3-rule strip.
2. **Dark Mode (`Starlit Night` + `8×8`):** Highlights eye-friendly night play and Row & Column Focus.
3. **Smart Logic Hint:** Hint bulb banner explaining a real deductive step on the board.
4. **Journey Chapters & Daily Calendar:** Shows 6 chapters, streaks, and 12 Badges.
5. **Victory & Share Card:** Golden foxes, confetti, new badge unlocked, and spoiler-free Share Result button.

---

## 6. Build & Store Upload Commands (Expo EAS)

```bash
# Install EAS CLI once
npm install -g eas-cli
eas login

# Configure eas.json (first time only)
eas build:configure

# Production Android App Bundle (.aab for Google Play)
eas build --platform android --profile production

# Production iOS build (.ipa for App Store Connect / TestFlight)
eas build --platform ios --profile production

# Submit directly to stores
eas submit --platform android
eas submit --platform ios
```
