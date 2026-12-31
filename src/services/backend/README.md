# GLØD backend architecture

## Milestone 0.19.0

This milestone defines provider-neutral contracts for authentication, profiles,
conversations and safety. It does not connect a backend provider and does not
change the app's local demo behavior.

## Contracts

- auth/AuthRepository.ts: session restoration, sign-in, sign-up, sign-out,
  password reset and account deletion.
- repositories/RemoteDomainRepositories.ts: authenticated profile operations,
  discovery, conversations, realtime message subscription, blocking and reports.
- repositories/GlodRepository.ts: current local app-state persistence boundary.
- repositories/LocalGlodRepository.ts: current AsyncStorage adapter.

## Security rules for implementations

- The backend must derive the current user from its verified session.
- Never authorize a read or write based on a client-provided owner/user ID.
- Enforce conversation membership and block rules on the server.
- Validate and rate-limit messages, reports, authentication and discovery.
- Store profile photos in private object storage and issue short-lived access URLs.
- Keep service-role/admin secrets on trusted server infrastructure only.
- Account deletion must cascade or schedule deletion of profile, media, messages
  and related personal data according to the published retention policy.
- Report submission must create a moderation case, not merely set a local flag.

## Not implemented yet

There is no live authentication, remote profile storage, realtime messaging,
photo upload, server-side moderation or account deletion endpoint. The app still
uses fictional profiles and local AsyncStorage data.

## Provider setup required

Before implementation can be activated, choose a provider and create its
project, configure iOS client credentials, define database schema and row-level
authorization policies, set up private storage, and provision trusted server
functions. Provider selection is intentionally not guessed in this milestone.
