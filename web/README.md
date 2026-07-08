# KE Bijli Coach

Home electricity coach for Karachi — appliance setup, unit scheduler, K-Electric bill tracker.

## Stack

- Next.js 16 · React 19 · Tailwind v4 · TypeScript
- Supabase (auth + DB) — optional demo mode with localStorage
- Multi-language: English · Urdu · Roman Urdu

## Run

```bash
cd web
npm install
cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000 → redirects to `/ur-roman`

## Supabase setup

1. Create project at supabase.com
2. Run `supabase/schema.sql` in SQL Editor
3. Enable Google auth + Email OTP in Authentication
4. Copy URL and keys to `.env.local`

## Admin

- `/ur-roman/admin` — dashboard
- `/ur-roman/admin/providers` — API keys (Anthropic, Gemini, GPT, DeepSeek, etc.)
- `/ur-roman/admin/pricing` — Rs 50/100/299 tiers

## Pricing (default)

| Product | PKR |
|---------|-----|
| Monthly subscription | 50 |
| Local bill parse | 50 |
| AI scan pack (3 tries) | 100 |
| Concierge full setup | 299 |

## Project layout

```
web/
  supabase/schema.sql
  src/
    app/[locale]/          # i18n routes
    app/api/               # bill parse, AI, payments, admin
    lib/appliances/        # catalog + watt math
    lib/ke/                # tariff + bill parser
    lib/scheduler/         # 200/300 unit engine
    components/
```

## Next phases

- [ ] Upload `Utilities wattage.xlsx` → seed catalog defaults
- [ ] Tesseract / ML Kit OCR for bill photos
- [ ] Expo APK (camera scan)
- [ ] Safepay / JazzCash live gateway
