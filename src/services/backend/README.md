# GLØD backend boundary

GLØD 0.18.0 introduces a persistence boundary so UI and state management do not
need to depend directly on AsyncStorage or a future backend vendor.

## Current state

- The app still uses the local AsyncStorage repository.
- There is no remote database, authentication, account creation, realtime
  messaging, image upload, or server-side moderation in this milestone.
- Existing local profile and demo data remain on the device.
- AsyncStorage is not encrypted and must not be treated as secure storage for
  sensitive production data.

## Remote backend requirements

A production implementation must provide, at minimum:

1. Account registration, sign-in, sign-out, session restoration and account
   deletion.
2. Server-authorized profile read/write operations and private photo storage.
3. Like/match creation with server-side rules and duplicate protection.
4. Realtime or reliably synchronized conversations with authorization checks.
5. Block/report enforcement and a moderation workflow.
6. Data export/deletion, retention rules, abuse controls and auditability.

The remote adapter must implement explicit domain operations and must never
trust client-supplied user IDs for authorization. Secrets and service-role
credentials must never be shipped in the iOS app.

## Configuration still required

Before a remote adapter can be enabled, the project owner must create and
configure a backend project, provide public client configuration through the
approved app configuration mechanism, define database policies and storage
rules, and provision any server-side functions. The provider is intentionally
not selected in this milestone.
