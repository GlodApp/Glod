# GLØD

**Ekte kjemi. Ekte mennesker.**

GLØD is a Norwegian dating app concept focused on personality, curiosity and meaningful connections.

## Current milestone

**0.2.0 — Design foundation**

This milestone establishes the first reusable visual foundation and the four main navigation destinations. It is an early app foundation, not a production dating service yet.

### App structure

- `App.tsx` — application shell and navigation state
- `src/theme/tokens.ts` — shared color, spacing, radius and typography tokens
- `src/components/TabBar.tsx` — accessible bottom navigation
- `src/screens/DiscoverScreen.tsx` — discovery introduction and conversation prompt
- `src/screens/EmptyStateScreen.tsx` — initial Matcher, Chat and Profil states

## Tech

- Expo SDK 54
- React Native 0.81
- React 19
- TypeScript

## Local development

```sh
npm install
npm run start
npm run typecheck
```

## Product principles

- Personality before superficial swiping
- Clear, respectful and safe interactions
- Norwegian-first language and experience
- Privacy and user control as core requirements

## Not implemented yet

Authentication, backend, real profiles, image storage, likes and matching, chat delivery, push notifications, verification, moderation and account deletion still need to be designed and implemented before launch.

## Security

Never commit API keys, service-role credentials, private user data or production secrets. Backend access must use appropriately scoped policies and server-side authorization.
