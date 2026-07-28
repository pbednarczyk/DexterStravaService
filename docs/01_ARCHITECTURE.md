# 01. Architektura

## 1. Widok ogólny

```mermaid
flowchart LR
    IPHONE[iPhone] --> HA[Home Assistant]
    HA -->|REST| API[dexter-strava API]
    HA <-->|MQTT| MQTT[MQTT broker]
    SCHED[Scheduler] --> RUNNER[Run coordinator]
    API --> RUNNER
    RUNNER --> BROWSER[Playwright browser engine]
    BROWSER --> PROFILE[(Persistent Chromium profile)]
    BROWSER --> STRAVA[Strava Web]
    RUNNER --> MQTT
    RUNNER --> LOGS[(Logs)]
```

## 2. Moduły MVP

### Application

Uruchamia konfigurację, logger, API, scheduler i klienta MQTT.

### Run Coordinator

Zapobiega równoległym uruchomieniom i zarządza pełnym przebiegiem zadania.

Stan zadania:

- `idle`
- `starting`
- `checking_session`
- `scanning`
- `giving_kudos`
- `completed`
- `login_required`
- `failed`

### Browser Engine

Odpowiada za:

- uruchomienie persistent context,
- stronę Playwright,
- tryb headless/headed,
- zamknięcie kontekstu,
- timeouty,
- screenshot przy błędzie.

### Session Manager

Odpowiada za wykrycie, czy użytkownik jest zalogowany. Nie zna hasła i nie loguje automatycznie.

### Feed Scanner

Odczytuje aktualnie widoczne karty aktywności, przewija feed i przekazuje kandydatów do modułu Kudos.

### Kudos Engine

Rozpoznaje stan przycisku Kudos i wykonuje kliknięcia zgodnie z limitem, trybem testowym i cooldownem.

### Scheduler

Tworzy cykliczne wywołania Run Coordinatora. Nie uruchamia nowego zadania, jeśli poprzednie jeszcze trwa.

### REST API

Udostępnia status oraz ręczne uruchamianie.

### MQTT Publisher

Publikuje stan serwisu i wyniki wykonań.

## 3. Proponowany stack

- Node.js LTS
- TypeScript
- Playwright
- Fastify
- MQTT.js
- `node-cron` albo `croner`
- Zod do walidacji konfiguracji
- Pino do logowania
- Vitest do testów

## 4. Struktura kodu

```text
src/
  app.ts
  config/
  api/
  browser/
  session/
  strava/
    selectors.ts
    feed-scanner.ts
    kudos-engine.ts
  runs/
    run-coordinator.ts
    run-result.ts
  scheduler/
  mqtt/
  shared/
tests/
config/
data/
  browser-profile/
  screenshots/
logs/
```

## 5. Reguły zależności

- warstwa Stravy korzysta z Browser Engine,
- API i Scheduler wywołują Run Coordinator,
- MQTT nie steruje bezpośrednio przeglądarką,
- selektory Stravy znajdują się wyłącznie w `strava/selectors.ts`,
- moduły domenowe nie importują Fastify ani Home Assistant,
- na MVP nie tworzymy systemu pluginów ani własnego event busa.

## 6. Współbieżność

Dozwolone jest maksymalnie jedno aktywne zadanie.

Kolejne żądanie otrzymuje HTTP `409 Conflict` i status aktualnie trwającego zadania.

## 7. Dane trwałe

Trwałe wolumeny:

- `/app/data/browser-profile`
- `/app/data/screenshots`
- `/app/logs`

Najważniejszy jest `browser-profile`. Jego utrata oznacza konieczność ponownego zalogowania.
