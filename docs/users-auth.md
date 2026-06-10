# Users and Auth

## User Resource

User responses do not include `hashed_password`.

```json
{
  "id": "user-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:00:00.000Z",
  "email": "user@example.com",
  "isChirpyRed": false
}
```

## Create User

```http
POST /api/users
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Rules:

- `email` is required and must be at least 5 characters.
- `password` is required and must be at least 8 characters.

Success response: `200`

```json
{
  "id": "user-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:00:00.000Z",
  "email": "user@example.com",
  "isChirpyRed": false
}
```

Common errors:

- `400` missing body, email, password, or minimum length violation
- `409` email already exists

## Login

```http
POST /api/login
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Success response: `200`

```json
{
  "id": "user-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:00:00.000Z",
  "email": "user@example.com",
  "isChirpyRed": false,
  "authToken": "jwt-token",
  "refreshToken": "refresh-token"
}
```

Common errors:

- `400` missing body, email, or password
- `401` incorrect email or password

## Refresh JWT

```http
POST /api/login/refresh
Authorization: Bearer <refresh-token>
```

Success response: `200`

```json
{
  "token": "new-jwt-token"
}
```

Common errors:

- `401` missing/invalid authorization header
- `401` invalid, revoked, or expired refresh token

## Revoke Refresh Token

```http
POST /api/revoke
Authorization: Bearer <refresh-token>
```

Success response: `204` with an empty response body.

Common errors:

- `401` missing/invalid authorization header
- `404` refresh token was not found

## Update User Credentials

```http
PUT /api/users
Authorization: Bearer <jwt>
```

Request body:

```json
{
  "email": "new-email@example.com",
  "password": "newpassword123"
}
```

Success response: `200`

```json
{
  "id": "user-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:05:00.000Z",
  "email": "new-email@example.com",
  "isChirpyRed": false
}
```

Common errors:

- `400` missing body or minimum length violation
- `401` missing/invalid JWT
- `404` user was not found

