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

- **Web:** Vercel — root directory `web`
- **Mobile:** EAS Build for Android APK
