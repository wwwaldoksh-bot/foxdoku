# Foxdoku — Pure Territory Logic Puzzle

A Japanese Autumn Zen logic puzzle mobile app built with **React Native (Expo + TypeScript)** for **Android**, **iOS**, and **Web**.

## Exact Gameplay Mechanics
- **Exclusive Territory:** Place exactly **one fox** in each colored region on the grid.
- **Row & Column Rule:** No two foxes may share the same row or column.
- **Personal Space (No Touching):** Two foxes cannot touch each other horizontally, vertically, or **diagonally**.
- **Pure Logical Deduction:** Every generated puzzle (`5×5` through `10×10`) is mathematically verified to have **strictly one unique solution**.
- **Tactile Controls:**
  - **Single tap or slide (drag):** Mark or erase `✕` across cells smoothly.
  - **Double-tap:** Place a fox (plus an optional `1-Tap Fox` mode toggle).
  - **Auto-✕ Propagation:** Placing a valid fox automatically crosses out its row, column, territory, and 8 surrounding neighbors.
- **3 Hearts System** + **3 Zen Helper Tools** (**Logic Hint Lantern** with rule explanations, **Maple Sweep**, and **Golden Fox Reveal**).
- **Modes:** Endless **Journey Mode** (`Level 1` → `10,000+` with periodic `? Mystery Fog` levels), deterministic worldwide **Daily Sanctuary** with streak tracking, and 6-tier **Zen Practice** (`5×5` to `10×10`).
- **100% Offline & Ad-Free** with local `AsyncStorage` progress persistence.

## Running Locally
```bash
npm install
npm run start      # Expo Go / Dev Server
npm run android    # Run on Android emulator/device
npm run ios        # Run on iOS simulator/device (macOS)
npm run web        # Preview in browser
```

## Verification & Tests
```bash
npm run typecheck    # Strict TypeScript check
npm run test:engine  # Verify 94 generated puzzles (5x5 -> 10x10) for 100% uniqueness, Auto-X, and logical hints
```

## Building for Android & iOS (EAS)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview      # Installable Android APK
eas build -p android --profile production   # Google Play AAB
eas build -p ios --profile production       # App Store IPA
```
