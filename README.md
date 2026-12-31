# GLØD

A Norwegian-first dating app prototype focused on personality, curiosity and meaningful connections.

## Current milestone

**0.19.0 — Backend domain contracts**

GLØD now has provider-neutral TypeScript contracts for authentication, profiles, conversations, realtime message subscriptions and safety operations. The current app remains on its local AsyncStorage adapter and fictional demo data; these contracts are preparation for a real backend, not a live integration.

## Current prototype features

- Native iOS Liquid Glass floating tab bar on supported iOS 26+ devices, with a GLØD-styled fallback on earlier versions.
- Local profile creation/editing, profile prompts, interests, relationship intention and lifestyle details.
- Fictional discovery profiles with age/distance/shared-interest filters and a daily pick.
- Local demo matches, searchable chat inbox, local messages and reactions.
- Local pause, block and report controls.
- AsyncStorage persistence through the GlodRepository adapter.

## Backend architecture

- src/services/repositories/GlodRepository.ts: local app-state persistence boundary.
- src/services/repositories/LocalGlodRepository.ts: current AsyncStorage adapter.
- src/services/auth/AuthRepository.ts: provider-neutral authentication contract.
- src/services/repositories/RemoteDomainRepositories.ts: profile, conversation and safety contracts.
- src/services/backend/README.md: security and provider setup requirements.

No backend provider has been selected or connected. There are no real accounts, remote profiles, remote matching, remote messages, photo uploads or server-side moderation yet.

## Requirements and native iOS setup

macOS, Node.js 22.13+, Xcode 26.4+ and an iPhone or iOS Simulator.

```sh
npm install
npx expo install --check
npm run typecheck
npx expo-doctor
npx expo prebuild --platform ios
cd ios && pod install && cd ..
npx expo run:ios --device
```

Use the native development build; Expo Go is not required.

## Security and privacy

AsyncStorage is not encrypted. Do not use real sensitive information in this prototype. A production backend must enforce authorization server-side, protect private photo storage, validate and rate-limit messages and reports, enforce block rules, and support account/data deletion. Never ship service-role credentials in the iOS app.

## GLØD 0.19.0

- Added provider-neutral AuthRepository contracts for session restore, registration, sign-in/out, password reset and account deletion.
- Added remote domain contracts for profile, conversation, realtime-message and safety operations.
- Documented mandatory server-side authorization and moderation requirements.
- Kept the running app on local AsyncStorage and fictional demo data; no nonfunctional backend UI or false integration was added.
- Version bumped to 0.19.0; iOS build number 19.
