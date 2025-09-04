# Newomen Platform

AI Companion for Personal Growth - Founded by Katrina Zhuk

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open http://localhost:3000

## Key Features

- **Voice AI Chat**: Real-time speech-to-speech with OpenAI Realtime API
- **Glassmorphic UI**: Beautiful liquid design with animations
- **Gamification**: Crystals, levels, achievements
- **Admin Panel**: Complete configuration at `/admin`
- **Mobile App**: iOS support via Capacitor

## Configuration

1. Navigate to `/admin` after login
2. Configure:
   - OpenAI API key (required for voice chat)
   - PayPal credentials
   - Other AI providers

## Database

Already configured in Supabase with all required tables:
- Users, profiles, subscriptions
- Chat sessions and messages
- Assessments and gamification
- Community features

## Mobile App

```bash
BUILD_TARGET=mobile npm run build
npx cap add ios
npx cap copy
npx cap open ios
```

## Support

For deployment and configuration, use the admin panel at `/admin`.