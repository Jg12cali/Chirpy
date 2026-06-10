# Chirps

## Chirp Resource

```json
{
  "id": "chirp-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:00:00.000Z",
  "body": "hello chirpy",
  "userId": "user-uuid"
}
```

## Create Chirp

```http
POST /api/chirps
Authorization: Bearer <jwt>
```

Request body:

```json
{
  "chirpBody": "hello chirpy",
  "userId": "user-uuid"
}
```

Rules:

- `chirpBody` is required.
- `chirpBody` must be a string.
- `chirpBody` must be 140 characters or less.
- `userId` is required.
- `userId` must be a valid UUID.
- `userId` must belong to a registered user.
- Banned words are replaced with asterisks.

Success response: `201`

```json
{
  "id": "chirp-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:00:00.000Z",
  "body": "hello chirpy",
  "userId": "user-uuid"
}
```

Common errors:

- `400` invalid body, invalid chirp body, invalid UUID, or chirp too long
- `401` missing/invalid JWT
- `404` user does not exist

## List Chirps

```http
GET /api/chirps
```

Optional query parameters:

```txt
authorID=<user-uuid>
sort=asc|desc
```

Examples:

```http
GET /api/chirps
GET /api/chirps?sort=desc
GET /api/chirps?authorID=user-uuid
GET /api/chirps?authorID=user-uuid&sort=desc
```

Behavior:

- Without `authorID`, returns all chirps.
- With `authorID`, returns only that user's chirps.
- `sort=asc` returns oldest first.
- `sort=desc` returns newest first.
- Missing or unknown `sort` defaults to `asc`.

Success response: `200`

```json
[
  {
    "id": "chirp-uuid",
    "createdAt": "2026-06-09T18:00:00.000Z",
    "updatedAt": "2026-06-09T18:00:00.000Z",
    "body": "hello chirpy",
    "userId": "user-uuid"
  }
]
```

If no chirps match, the endpoint returns an empty array:

```json
[]
```

## Get Chirp

```http
GET /api/chirps/:chirpId
```

Success response: `200`

```json
{
  "id": "chirp-uuid",
  "createdAt": "2026-06-09T18:00:00.000Z",
  "updatedAt": "2026-06-09T18:00:00.000Z",
  "body": "hello chirpy",
  "userId": "user-uuid"
}
```

Common errors:

- `400` chirp ID is not a valid UUID
- `404` chirp does not exist

## Delete Chirp

```http
DELETE /api/chirps/:chirpId
Authorization: Bearer <jwt>
```

Only the chirp owner can delete their chirp.

Success response: `204` with an empty response body.

Common errors:

- `400` chirp ID is not a valid UUID
- `401` missing/invalid JWT
- `404` chirp does not exist or does not belong to the current user

