# KE Bijli Coach

Home electricity coach for Karachi — appliance setup, unit scheduler, K-Electric bill tracker.

## Structure

| Folder | Description |
|--------|-------------|
| `web/` | Next.js 16 web app (Vercel) |
| `mobile/` | Expo Android app (APK) |

## Web

```bash
cd web
npm install
cp .env.local.example .env.local
npm run dev
```

## Mobile

```bash
cd mobile
npm install
npx expo start
```

Build APK: `npm run build:apk` (EAS) or see `mobile/README.md`.

## Deploy

- **Web (live):** https://ke-bijli-coach.vercel.app
- **GitHub:** https://github.com/shumyleshafiq01-jpg/ke-bijli-coach
- **Mobile:** EAS Build for Android APK (see below)

## Build APK (one-time setup)

1. Create free account at [expo.dev](https://expo.dev)
2. Create access token: expo.dev → Account → Access Tokens
3. Add `EXPO_TOKEN` to GitHub repo secrets (Settings → Secrets)
4. Locally once:
   ```bash
   cd mobile
   npx eas-cli login
   npx eas-cli init
   npm run build:apk
   ```
   Or trigger **Build Android APK** workflow in GitHub Actions.

Download the APK from the Expo builds dashboard when complete.
