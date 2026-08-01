# 05. REST, MQTT i Home Assistant

## 1. REST API

Bazowa ścieżka: `/api/v1`

### `GET /health`

Odpowiedź:

```json
{
  "status": "ok",
  "version": "0.1.0"
}
```

### `GET /api/v1/status`

```json
{
  "serviceState": "idle",
  "sessionState": "authenticated",
  "lastRun": null,
  "nextScheduledRun": null
}
```

### `POST /api/v1/runs`

Body opcjonalne:

```json
{
  "mode": "live",
  "maxKudos": 20
}
```

Odpowiedź `202 Accepted`:

```json
{
  "runId": "uuid",
  "state": "starting"
}
```

Gdy zadanie trwa: `409 Conflict`.

### `GET /api/v1/runs/current`

Zwraca bieżące zadanie lub `204 No Content`.

### `GET /api/v1/runs/last`

Zwraca wynik ostatniego zadania.

### `POST /api/v1/session/check`

Wymusza sprawdzenie sesji bez rozdawania Kudos.

Przykład:

```bash
curl -X POST http://localhost:3000/api/v1/session/check
```

Odpowiedź diagnostyczna może mieć HTTP `200` również dla `login_required`:

```json
{
  "state": "login_required",
  "checkedAt": "2026-08-02T00:00:00.000Z",
  "currentUrl": "https://www.strava.com/login",
  "reason": "login screen or login controls detected"
}
```

Błąd techniczny zwraca `5xx` i bezpieczny wynik bez cookies, tokenów,
localStorage ani HTML strony.

### Tryb logowania

Tryb logowania w MVP powinien być komendą CLI, nie publicznym endpointem:

```bash
npm run session:login
npm run session:check
```

## 2. Uwierzytelnianie API

W sieci lokalnej można zacząć od statycznego Bearer tokenu:

```http
Authorization: Bearer <DEXTER_STRAVA_API_TOKEN>
```

`/health` może pozostać publiczny w sieci dockerowej.

## 3. MQTT

Prefiks: `dexter/strava`

Tematy retained:

- `dexter/strava/availability`
- `dexter/strava/state`
- `dexter/strava/session/state`
- `dexter/strava/last_run`

Tematy zdarzeniowe:

- `dexter/strava/run/started`
- `dexter/strava/run/completed`
- `dexter/strava/run/failed`

Przykład `last_run`:

```json
{
  "runId": "uuid",
  "finishedAt": "2026-07-28T20:00:00+02:00",
  "kudosGiven": 14,
  "activitiesSeen": 31,
  "stopReason": "feed_exhausted"
}
```

## 4. Home Assistant

### Minimalna integracja MVP

Nie tworzymy od razu własnej integracji Python.

Używamy:

- REST command do uruchamiania,
- sensorów MQTT,
- binary sensor MQTT,
- przycisku template lub script.

### Encje

- `binary_sensor.dexter_strava_logged_in`
- `sensor.dexter_strava_state`
- `sensor.dexter_strava_last_run`
- `sensor.dexter_strava_last_kudos_count`
- `button.dexter_strava_run`

### Przykładowy REST command

```yaml
rest_command:
  dexter_strava_run:
    url: "http://dexter-strava:3000/api/v1/runs"
    method: POST
    headers:
      authorization: !secret dexter_strava_authorization
      content-type: "application/json"
    payload: '{"mode":"live"}'
```

### Powiadomienie o sesji

Automatyzacja HA reaguje na:

```text
dexter/strava/session/state = login_required
```

i wysyła push na iPhone.

## 5. iPhone

Najprostsza ścieżka:

1. przycisk na dashboardzie HA,
2. widżet Home Assistant,
3. Skrót iOS wywołujący skrypt lub webhook HA,
4. opcjonalnie komenda Siri uruchamiająca Skrót.

Telefon jest pilotem. Playwright działa na serwerze.
