# GLØD

A Norwegian-first dating app prototype focused on personality, curiosity and meaningful connections.

## Current milestone

**0.20.0 — Stability, recovery and UX polish**

This release hardens local data loading, serializes persistence writes, improves discovery image and distance handling, and adds a recovery screen for unexpected rendering errors. Profile details that users have not explicitly supplied are no longer preselected by the form.

> GLØD remains a local prototype. There are no real accounts, backend, remote matching or real messaging. Every discovery profile is fictional demo content. Profile and test interactions are stored locally on the device using AsyncStorage.

## Current features

- Native iOS Liquid Glass floating tab bar on supported iOS 26+ devices, with a GLØD-styled fallback on earlier versions.
- Local profile creation/editing, prompts, interests, relationship intention and optional lifestyle details.
- Fictional discovery profiles with age, distance and shared-interest filters, gallery navigation and daily pick.
- Local demo matches, searchable chat inbox, messages and reactions.
- Local pause, block and report controls.
- Repository boundary with AsyncStorage implementation.
- Provider-neutral backend contracts for future authentication, profiles, conversations, realtime messages and safety operations.

## Stability improvements in 0.20.0

- Validates and normalizes local profile, match, message and coordinate data before it reaches screens.
- Ignores malformed records rather than allowing them to crash the interface.
- Serializes AsyncStorage writes so older state cannot finish after and overwrite newer state.
- Clears recoverable storage warnings after a subsequent successful write.
- Resets image fallback state when moving between gallery photos.
- Clamps the Haversine calculation against floating-point edge cases.
- Displays sub-kilometre distances accurately instead of rounding them up to 1 km.
- Leaves relationship intention and lifestyle options unselected until the user chooses them.
- Removes duplicate interests while preserving the first spelling entered.
- Adds an app-level render error boundary with a retry action.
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

## GLØD 0.20.0

- Version bumped to 0.20.0; iOS build number 20.
- See Stability improvements above for the complete change summary.
- GitHub Actions now runs the repository validation command on pushes to main/feature branches and on pull requests targeting main.
