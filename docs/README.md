# Chirpy API Docs

Chirpy is a small social posting API for creating users, logging in, posting short chirps, filtering and sorting chirps, and managing user upgrades through a Polka webhook.

The API is built around a few core resources:

- Users can sign up, log in, refresh JWTs, revoke refresh tokens, and update credentials.
- Chirps are short posts owned by users.
- Chirpy Red status is stored on users and can be updated by an authenticated Polka webhook via API key.
- Admin/system endpoints support local health checks, static app serving, metrics, and dev-only user resets.

This docs folder explains how to call each endpoint, what request bodies should look like, what responses come back, and which auth headers are required.

## Local Server

Base URL for local development:

```txt
http://localhost:8080
```

All JSON endpoints expect:

```http
Content-Type: application/json
```

Error responses use this shape:

```json
{
  "message": "Something went wrong."
}
```

## Authentication

JWT-protected endpoints use:

```http
Authorization: Bearer <jwt>
```

Polka webhook endpoints use:

```http
Authorization: ApiKey <polka-api-key>
```

## Endpoint Groups

- [Users and Auth](./users-auth.md)
- [Chirps](./chirps.md)
- [Polka Webhooks](./webhooks.md)
- [Admin and System](./admin-system.md)
