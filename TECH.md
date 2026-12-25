# Tech downloaded in this project

This file lists the packages installed in **my-react-native-app**, what each one is for, and where the app uses it.

Versions below are what `npm ls --depth=0` currently has on disk (from `package.json` + `package-lock.json`).

Install them with:

```bash
npm install
```

---

## App platform

| Package | Installed | Role |
| --- | --- | --- |
| `expo` | 58.1.5 | Expo SDK, Metro, and native modules host |
| `react` | 19.3.0 | UI library |
| `react-native` | 0.88.2 | Native mobile runtime |
| `react-dom` | 19.3.0 | React renderer for web |
| `react-native-web` | 0.21.4 | Runs React Native UI in the browser |
| `typescript` | 6.0.3 | Type checking (dev) |

Entry point: `expo-router/entry` (see `package.json`).

---

## Routing and native UI

| Package | Installed | Role in this app |
| --- | --- | --- |
| `expo-router` | 58.1.2 | File-based screens under `src/app` |
| `expo-splash-screen` | 58.0.16 | Keep the splash up until Clerk is ready (`src/app/_layout.tsx`) |
| `expo-symbols` | 58.0.5 | SF Symbols / Material icons |
| `expo-image` | 58.0.19 | Cached images (avatars, covers) |
| `react-native-safe-area-context` | 5.11.1 | Notch / home-indicator padding |
| `react-native-screens` | 4.31.0 | Native screens; `SafeAreaView` from `react-native-screens/experimental` |
| `react-native-gesture-handler` | 3.3.0 | `GestureHandlerRootView` and swipe-to-delete |
| `react-native-reanimated` | 4.7.1 | Animations and swipeable rows |
| `react-native-worklets` | 0.13.3 | Worklet helpers used with Reanimated |

---

## Audio, files, and sharing

These are the packages behind play / download / export MP3.

| Package | Installed | Role in this app |
| --- | --- | --- |
| `expo-audio` | 58.0.12 | Play voice-overs (`useAudioPlayer`); silent-mode playback in `_layout.tsx` |
| `expo-file-system` | 58.0.18 | Cache downloaded MP3s (`src/lib/audio-cache.ts`, `src/hooks/use-clip-file.ts`) |
| `expo-sharing` | 58.0.25 | Native share sheet for an MP3 (`Sharing.shareAsync` in `use-clip-file.ts`) |

`expo-sharing` is also listed as a plugin in `app.json`. Export on the generation screen calls `clipFile.share()`, which copies the cached file and opens the system share sheet (AirDrop, Messages, Save to Files, and so on).

---

## Auth, data, and state

| Package | Installed | Role in this app |
| --- | --- | --- |
| `@clerk/expo` | 4.18.11 | Sign-in, session, biometrics, billing / web checkout |
| `@supabase/supabase-js` | 2.121.0 | Database and Storage client |
| `@tanstack/react-query` | 5.108.9 | Server state, cache, mutations |
| `zustand` | 5.1.1 | Local studio store (`src/store/studio-store.ts`) |
| `date-fns` | 4.4.0 | Date formatting (`format`, `startOfMonth`) |

Clerk token cache uses `expo-secure-store`. Biometric credentials are stored in `src/lib/biometrics.ts`.

---

## Device APIs

| Package | Installed | Role in this app |
| --- | --- | --- |
| `expo-secure-store` | 58.0.4 | Encrypted storage for Clerk / biometrics; plugin in `app.json` |
| `expo-notifications` | 58.1.12 | Local “script / voice-over finished” notifications |
| `expo-network` | 58.0.6 | Pause React Query when the phone is offline |
| `expo-constants` | 58.0.16 | Dev server host for the upgrade web page |
| `expo-linking` | 58.0.18 | Deep links after checkout |
| `expo-web-browser` | 58.1.0 | In-app browser for links and upgrade |

---

## Styling

| Package | Installed | Role |
| --- | --- | --- |
| `nativewind` | 4.2.7 | Tailwind `className` on React Native views |
| `tailwindcss` | 3.4.19 | Tailwind CSS (dev) |
| `prettier-plugin-tailwindcss` | 0.5.14 | Sort Tailwind classes (dev) |

NativeWind is wired in `babel.config.js` and `metro.config.js` (`src/global.css`).

---

## Installed, but not imported in app source

These are in `package.json` / `node_modules`. Some come with the Expo template or are pulled in as native peers. The current `src/` code does not import them directly.

| Package | Installed |
| --- | --- |
| `@expo/ui` | 58.2.1 |
| `expo-application` | 58.1.2 |
| `expo-device` | 58.0.5 |
| `expo-font` | 58.0.12 |
| `expo-glass-effect` | 58.0.6 |
| `expo-intent-launcher` | 58.0.3 |
| `expo-status-bar` | 58.0.6 |
| `expo-system-ui` | 58.0.7 |

---

## Dev tools

| Package | Installed | Role |
| --- | --- | --- |
| `babel-preset-expo` | 58.0.32 | Babel preset for Expo + React Compiler / NativeWind |
| `eslint` | 9.39.5 | Linting (`npm run lint`) |
| `eslint-config-expo` | 58.0.4 | Expo ESLint rules |
| `@types/react` | 19.3.4 | React TypeScript types |

---

## Expo plugins (`app.json`)

Native config is applied for:

- `expo-router`
- `expo-splash-screen`
- `expo-secure-store`
- `expo-audio`
- `expo-sharing`

---

## Quick check

```bash
npm ls --depth=0
```

That prints every top-level package actually downloaded into `node_modules`.

---

## External install packages

These are the extra packages added on top of Expo / React Native. Use these commands to install them again on a fresh copy of the project.

### Third-party libraries (`npm install`)

| Package | Command |
| --- | --- |
| `@clerk/expo` | `npm install @clerk/expo` |
| `@supabase/supabase-js` | `npm install @supabase/supabase-js` |
| `@tanstack/react-query` | `npm install @tanstack/react-query` |
| `date-fns` | `npm install date-fns` |
| `zustand` | `npm install zustand` |
| `nativewind` | `npm install nativewind` |
| `tailwindcss` (dev) | `npm install -D tailwindcss` |
| `prettier-plugin-tailwindcss` (dev) | `npm install -D prettier-plugin-tailwindcss` |

All third-party packages in one shot:

```bash
npm install @clerk/expo @supabase/supabase-js @tanstack/react-query date-fns zustand nativewind
npm install -D tailwindcss prettier-plugin-tailwindcss
```

### Extra Expo modules (`npx expo install`)

Expo packages should be installed with `npx expo install` so they match SDK 58.

| Package | Command |
| --- | --- |
| `expo-audio` | `npx expo install expo-audio` |
| `expo-file-system` | `npx expo install expo-file-system` |
| `expo-sharing` | `npx expo install expo-sharing` |
| `expo-notifications` | `npx expo install expo-notifications` |
| `expo-secure-store` | `npx expo install expo-secure-store` |
| `expo-network` | `npx expo install expo-network` |
| `expo-image` | `npx expo install expo-image` |
| `expo-application` | `npx expo install expo-application` |
| `expo-device` | `npx expo install expo-device` |
| `expo-glass-effect` | `npx expo install expo-glass-effect` |
| `expo-intent-launcher` | `npx expo install expo-intent-launcher` |
| `@expo/ui` | `npx expo install @expo/ui` |

All extra Expo modules in one shot:

```bash
npx expo install expo-audio expo-file-system expo-sharing expo-notifications expo-secure-store expo-network expo-image expo-application expo-device expo-glass-effect expo-intent-launcher @expo/ui
```

After installing Expo modules that need native setup, add their plugins in `app.json` (`expo-audio`, `expo-sharing`, `expo-secure-store`).
