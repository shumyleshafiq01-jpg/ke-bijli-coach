# KE Bijli Coach — Mobile (Expo)

Android app for appliance setup, unit scheduler, and KE bill camera scan.

## Setup

```bash
cd mobile
npm install
```

Copy `.env.example` to `.env` and set your Vercel URL:

```
EXPO_PUBLIC_API_URL=https://your-app.vercel.app
```

## Run

```bash
npm start
# Scan QR with Expo Go, or:
npm run android
```

## Build APK

Requires [Expo account](https://expo.dev) and EAS CLI:

```bash
npm install -g eas-cli
eas login
eas build:configure
npm run build:apk
```

The `preview` profile produces a downloadable **APK** (not AAB).

## Tabs

| Tab | Feature |
|-----|---------|
| Home | Overview + stats |
| Saman | Appliance catalog |
| Schedule | 200/300 unit tips |
| Bill | Camera/gallery bill scan |
