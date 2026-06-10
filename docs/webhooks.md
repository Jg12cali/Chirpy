# Polka Webhooks

## Authentication

Polka webhook requests must include:

```http
Authorization: ApiKey <polka-api-key>
```

The API key must match `POLKA_KEY` from the `.env` file.

## Upgrade User

```http
POST /api/polka/webhooks
Authorization: ApiKey <polka-api-key>
Content-Type: application/json
```

Request body:

```json
{
  "event": "user.upgraded",
  "data": {
    "userId": "user-uuid"
  }
}
```

Behavior:

- If `event` is `user.upgraded`, the user is marked as Chirpy Red.
- If `event` is anything else, the request is ignored.
- Repeated `user.upgraded` events are safe because setting `is_chirpy_red` to `true` is idempotent.

Success responses:

- `204` if the user was upgraded successfully
- `204` if the event type is ignored

Both success cases return an empty response body.

Common errors:

- `400` missing body, event, data, or user ID
- `401` missing, malformed, or incorrect API key
- `404` user does not exist

