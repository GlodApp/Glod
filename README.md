# GLØD

A Norwegian-first dating app prototype focused on personality, curiosity and meaningful connections.

## Current milestone

**0.27.0 — Smoother profile editing**

This release improves birth-date entry so the date is edited as digits and formatted when leaving the field, avoiding punctuation changes while typing.

> GLØD remains a local prototype. There are no real accounts, backend, remote matching or real messaging. Every discovery profile is fictional demo content. Profile and test interactions are stored locally on the device using AsyncStorage.

## Current features

- Native iOS Liquid Glass floating tab bar on supported iOS 26+ devices, with a GLØD-styled fallback on earlier versions.
- Local profile creation/editing with at least one required profile photo, prompts, interests, relationship intention and optional lifestyle details.
- Add, change and remove the local profile image, with a fallback if the selected image cannot be loaded.
- Fictional discovery profiles with age, distance and shared-interest filters, gallery navigation and daily pick.
- Local demo matches, message-only search within existing conversations, messages and reactions. There is no global user search or public people directory.
- Local pause and block controls. Reporting a profile also hides it from discovery and removes its local match/conversation; reports are not sent to a moderation team.
- Repository boundary with AsyncStorage implementation and provider-neutral backend contracts.

## Everyday quality-of-life improvements in 0.27.0

- Inbox search is limited to message text inside conversations that already exist. Names, cities and profile biographies are not searchable, and the app has no global user search.
- Relative activity labels in the inbox refresh once per minute while the screen remains open.
- A profile cannot be created or saved without a selected profile photo; a photo that fails to load must be replaced.
- Existing saved profiles without a usable photo are routed back to profile completion before the rest of the app can be used.
- Empty or whitespace-only photo URIs are treated as missing during storage normalization, so legacy data cannot bypass the profile-photo requirement.
- Birth dates can be typed as eight digits without auto-inserted dots moving the cursor; GLØD adds the DD.MM.YYYY formatting when the field loses focus and saves a normalized date.
- Conversation view follows new content only while the reader is near the bottom; scrolling up to read older messages no longer gets interrupted by automatic jumps.
- Sending a message and focusing the composer still scrolls to the newest message.
- Profile photo editor supports removing a selected picture and shows a recoverable placeholder if the image URI is unavailable.
- Saved age is recalculated from a valid date of birth when local data is loaded, so it does not remain stale after a birthday.
- Duplicate match and message IDs are normalized away before rendering; messages are restored in chronological order.
- Resetting demo data now also clears local block/report test records and the stale discovery match notice, while preserving the profile and discovery pause preference.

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
- Uses a virtualized FlatList for conversation history.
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

## GLØD 0.27.0

- Version bumped to 0.27.0; iOS build number 27.
- Includes smoother birth-date editing, required photo enforcement for new and existing profiles, safe local reporting behavior, restricted inbox message search, chat improvements and stronger local data normalization.
