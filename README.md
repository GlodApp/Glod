# GLØD

A Norwegian-first dating app prototype focused on personality, curiosity and meaningful connections.

## Current milestone

**0.18.0 — Backend-ready data layer**

GLØD now routes app-state persistence through a repository interface. The current adapter still uses AsyncStorage, but the state-management hook no longer imports the storage implementation directly. This creates a clear seam for a future remote implementation without coupling screens to a backend vendor.

> Important: this is still a local prototype. There are no real accounts, backend, remote matching or real messaging. Every discovery profile is fictional demo content. Profile and test interactions are stored locally on the device using AsyncStorage.

## Features in this build

- Native iOS Liquid Glass floating tab bar on supported iOS 26+ devices, with a GLØD-styled fallback on earlier versions.
- Create and edit a local profile with name, date of birth, gender identity, discovery preferences, city, bio, interests, relationship intention and lifestyle details.
- Select a profile image from the device photo library.
- Browse fictional demo profiles, use age/distance/shared-interest filters, and see a daily pick.
- Swipe to like or pass; inspect matches and shared interests.
- Search the local chat inbox, send local demo messages and react to messages.
- Pause discovery and locally block or report demo profiles.
- Persist local profile, matches and chat state using the local repository adapter.

## Technology

- Expo SDK 58, React Native 0.88, React 19.3 and TypeScript 6.
- Expo GlassEffect, Expo ImagePicker and Expo Location.
- AsyncStorage through GlodRepository and localGlodRepository.
- Expo Dev Client for a dedicated native development app.

## Repository architecture

- src/services/repositories/GlodRepository.ts defines the persistence boundary.
- src/services/repositories/LocalGlodRepository.ts adapts the current AsyncStorage implementation.
- src/storage/appStorage.ts remains responsible for the local storage format.
- src/hooks/useGlodStore.ts consumes the repository adapter instead of importing AsyncStorage operations directly.

See src/services/backend/README.md for backend requirements and outstanding configuration. No backend provider has been selected or connected in this milestone.

## Requirements

- macOS, Node.js 22.13 or newer, Xcode 26.4 or newer.
- An iPhone and USB cable, or the iOS Simulator.

## Run as a native iOS development app

```sh
npm install
npx expo install --check
npm run typecheck
npx expo-doctor
npx expo prebuild --platform ios
cd ios && pod install && cd ..
npx expo run:ios --device
```

The app is intended to run as a native development build. Expo Go is not required. Open ios/*.xcworkspace if you need to configure signing in Xcode.

## Known prototype limitations

- Demo profile photos are loaded from Unsplash and require an internet connection.
- All discovery and match profiles are fictional.
- City-centre coordinates are approximate and are not the live location of any person.
- Chat messages are stored locally; no message is sent to another person.
- Profile images are local device URIs and are not uploaded.
- AsyncStorage is not encrypted. Do not use real sensitive information in this prototype.
- No registration, Apple sign-in, backend, remote matching, push notifications, production moderation, server-side blocking, or production privacy controls exist.

## Security and privacy

Do not commit API keys, production credentials or real user data. A production backend must enforce server-side authorization, secure photo access, block/report rules, retention and deletion policies, and receive a dedicated privacy and security review. Never ship service-role credentials in the iOS app.

## GLØD 0.18.0

- Added a typed repository interface for app-state persistence.
- Added a local AsyncStorage adapter and routed the app store hook through it.
- Documented the future backend boundary, security requirements and provider configuration dependencies.
- Kept all current local prototype behavior intact; no remote service is configured or claimed.
- Version bumped to 0.18.0; iOS build number 18.
