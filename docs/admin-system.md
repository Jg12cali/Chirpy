# Admin and System

## Health Check

```http
GET /api/healthz
```

Success response: `200`

```txt
OK
```

## Static App

```http
GET /app/*
```

Serves files from:

```txt
src/app
```

Requests to `/app` increment the in-memory file server hit counter.

## Admin Metrics

```http
GET /admin/metrics
```

Success response: `200`

Returns an HTML page showing how many times the static app has been visited.

## Reset Users

```http
POST /admin/reset
```

Deletes all users from the database.

This endpoint only works when:

```txt
PLATFORM=dev
```

Success response: `200`

```txt
Users deleted
```

Common errors:

- `403` environment is not `dev`

