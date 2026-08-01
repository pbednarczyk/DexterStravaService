# 08. Roadmapa i checklista

Statusy:

- `[ ]` do zrobienia
- `[~]` w trakcie
- `[x]` zakończone
- `[!]` zablokowane

## Etap 1: dokumentacja

- [x] brief projektu
- [x] architektura MVP
- [x] wymagania funkcjonalne i niefunkcjonalne
- [x] strategia sesji i autentykacji
- [x] opis silnika Kudos
- [x] REST, MQTT i Home Assistant
- [x] strategia deploymentu
- [x] plan testów i bezpieczeństwa
- [x] prompt startowy dla Codex

**Kryterium:** Codex może rozpocząć tworzenie szkieletu bez zgadywania podstawowego zakresu.

## Etap 2: szkielet aplikacji

- [x] inicjalizacja Node.js + TypeScript
- [x] linting i formatowanie
- [x] Fastify
- [x] Zod config
- [x] Pino logger
- [x] Vitest
- [x] Dockerfile
- [x] docker-compose
- [x] `GET /health`

**Akceptacja:** kontener startuje i healthcheck odpowiada.

## Etap 3: Browser Engine

- [x] instalacja Playwright
- [x] persistent context
- [x] wolumen profilu
- [x] tryb headed/headless
- [x] kontrolowane zamykanie
- [x] screenshot błędu
- [x] komenda `session:login`

**Akceptacja:** ręczne logowanie przetrwa restart kontenera.

## Etap 4: Session Manager

- [x] detekcja zalogowania
- [x] detekcja strony logowania
- [x] status `login_required`
- [x] status `verification_required`
- [x] niejednoznaczny ekran jako `error`
- [x] `POST /api/v1/session/check`
- [x] komenda `session:check`
- [x] logi i rezultat

**Akceptacja:** pusty profil zwraca `login_required`, poprawny profil `authenticated`.

## Etap 5: Feed Scanner, test mode

- [ ] centralny plik selektorów
- [ ] otwarcie feedu
- [ ] rozpoznawanie kart
- [ ] ID aktywności
- [ ] deduplicacja
- [ ] scroll
- [ ] limity końca
- [ ] test mode

**Akceptacja:** raport kandydatów bez klikania.

## Etap 6: Kudos Engine

- [ ] rozpoznanie nieaktywnego przycisku
- [ ] kliknięcie
- [ ] potwierdzenie zmiany stanu
- [ ] cooldown
- [ ] max per run
- [ ] obsługa błędu pojedynczej karty

**Akceptacja:** limit 1 powoduje dokładnie jedno poprawne Kudos.

## Etap 7: Run Coordinator i API

- [ ] model RunResult
- [ ] blokada równoległych zadań
- [ ] `POST /api/v1/runs`
- [ ] `GET /api/v1/runs/current`
- [ ] `GET /api/v1/runs/last`
- [ ] token API

**Akceptacja:** HA lub curl może uruchomić zadanie i odczytać wynik.

## Etap 8: Scheduler

- [ ] cron z konfiguracji
- [ ] timezone Europe/Warsaw
- [ ] wyłączenie domyślne
- [ ] pomijanie, gdy zadanie trwa
- [ ] rejestrowanie następnego wykonania

**Akceptacja:** zaplanowane zadanie uruchamia ten sam Run Coordinator.

## Etap 9: MQTT i Home Assistant

- [ ] klient MQTT
- [ ] availability
- [ ] session state
- [ ] last run
- [ ] REST command HA
- [ ] sensory MQTT
- [ ] przycisk HA
- [ ] push `login_required`

**Akceptacja:** pełna obsługa z aplikacji HA na iPhone.

## Etap 10: stabilizacja i migracja

- [ ] retry techniczny
- [ ] recovery po crashu
- [ ] pomiar RAM/CPU
- [ ] obraz arm64
- [ ] test na Raspberry Pi
- [ ] backup profilu
- [ ] instrukcja aktualizacji
- [ ] włączenie schedulera

**Akceptacja:** serwis działa stabilnie na wybranym hoście produkcyjnym.

## Backlog po MVP

- [ ] historia wykonań w SQLite
- [ ] prosty dashboard
- [ ] własna integracja Home Assistant
- [ ] obsługa klubowego feedu
- [ ] filtry osób i typów aktywności
- [ ] metryki Prometheus
- [ ] InfluxDB/Grafana
