# GLØD

A Norwegian-first dating app prototype focused on personality, curiosity and meaningful connections.

## Current milestone

**0.23.0 — Stability and chat performance**

This release hardens local data loading and persistence, improves discovery ordering and image fallbacks, and changes conversation history to a virtualized list so longer chats render more efficiently.

> GLØD remains a local prototype. There are no real accounts, backend, remote matching or real messaging. Every discovery profile is fictional demo content. Profile and test interactions are stored locally on the device using AsyncStorage.

## Current features

- Native iOS Liquid Glass floating tab bar on supported iOS 26+ devices, with a GLØD-styled fallback on earlier versions.
- Local profile creation/editing, prompts, interests, relationship intention and optional lifestyle details.
- Fictional discovery profiles with age, distance and shared-interest filters, gallery navigation and daily pick.
- Local demo matches, searchable chat inbox, messages and reactions.
- Local pause, block and report controls.
- Repository boundary with AsyncStorage implementation and provider-neutral backend contracts.

## Stability and performance improvements

- Validates and normalizes persisted profile, match, message and coordinate data before it reaches the screens.
- Skips malformed persisted records rather than allowing unsafe shapes to crash the UI.
- Trims and deduplicates profile interests when saving and when normalizing existing local data.
- Serializes AsyncStorage writes so older operations cannot overwrite newer state.
- Clears storage warnings after a subsequent successful write.
- Resets image fallback state when moving between discovery gallery photos.
- Adds graceful image fallbacks in the discovery card, own profile and match detail view.
- Clamps Haversine calculations against floating-point edge cases and displays sub-kilometre distances accurately.
- Makes distance-first discovery ordering deterministic by sorting proximity groups before prioritizing shared interests.
- Leaves relationship intention and lifestyle options unselected until explicitly provided by the user.
- Adds an app-level render error boundary with a retry action.
- Uses a virtualized FlatList for conversation history, reducing the amount of off-screen message UI rendered in long conversations.
- Fixes React Native style constants and an invalid Ionicons name found by CI.
- Adds GitHub Actions validation for TypeScript and Expo dependency/configuration checks.

## Backend architecture

- src/services/repositories/GlodRepository.ts: local app-state persistence boundary.
- src/services/repositories/LocalGlodRepository.ts: current AsyncStorage adapter.
- src/services/auth/AuthRepository.ts: provider-neutral authentication contract.
- src/services/repositories/RemoteDomainRepositories.ts: profile, conversation and safety contracts.
- src/services/backend/README.md: security and provider setup requirements.

No backend provider has been selected or connected. There are no live accounts, remote profiles, remote matching, remote messages, photo uploads or server-side moderation yet.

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

## Known prototype limitations

- Demo profile photos are loaded from Unsplash and require an internet connection.
- All discovery and match profiles are fictional.
- City-centre coordinates are approximate and are not the live location of any person.
- Chat messages are stored locally; no message is sent to another person.
- Profile images are local device URIs and are not uploaded.
- AsyncStorage is not encrypted. Do not use real sensitive information in this prototype.
- Blocking, reporting and pausing are local only. No moderation team receives reports.
- No registration, Apple sign-in, backend, remote matching, push notifications, production moderation or server-side privacy controls exist yet.

## Security and privacy

A production backend must enforce authorization server-side, protect private photo storage, validate and rate-limit messages and reports, enforce block rules, and support account/data deletion. Never ship service-role credentials in the iOS app.

## GLØD 0.23.0

- Version bumped to 0.23.0; iOS build number 23.
- Conversation history now uses a virtualized list and shared date formatters.
- Includes the stability, deterministic discovery ranking and image recovery improvements from 0.22.0.
