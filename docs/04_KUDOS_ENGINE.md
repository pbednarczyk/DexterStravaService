# 04. Silnik Kudos

## 1. Przepływ zadania

```mermaid
flowchart TD
    A[Start] --> B[Otwórz persistent context]
    B --> C[Sprawdź sesję]
    C -->|brak sesji| X[login_required]
    C -->|sesja OK| D[Otwórz feed]
    D --> E[Znajdź karty aktywności]
    E --> F{Kudos dostępny?}
    F -->|nie| G[Pomiń]
    F -->|tak, test mode| H[Zapisz kandydata]
    F -->|tak| I[Kliknij Kudos]
    I --> J[Cooldown]
    G --> K[Przewiń]
    H --> K
    J --> K
    K --> L{Limit lub koniec?}
    L -->|nie| E
    L -->|tak| M[Zapisz wynik]
```

## 2. Model wyniku

```ts
type RunResult = {
  runId: string;
  trigger: "manual" | "schedule" | "home_assistant";
  mode: "live" | "test";
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  activitiesSeen: number;
  candidatesFound: number;
  kudosGiven: number;
  alreadyKudosed: number;
  skipped: number;
  errors: number;
  stopReason:
    "feed_exhausted" | "kudos_limit" | "scroll_limit" | "login_required" | "cancelled" | "failed";
};
```

## 3. Identyfikacja aktywności

Preferowana kolejność:

1. stabilny atrybut `data-*`,
2. dostępna nazwa przycisku,
3. semantyczna rola i tekst,
4. CSS jako ostateczność.

Selektory są centralizowane w jednym pliku.

## 4. Deduplicacja w ramach zadania

Każda rozpoznana karta powinna mieć identyfikator:

- URL aktywności,
- ID aktywności z linku,
- awaryjnie hash wybranych danych karty.

Zestaw `seenActivityIds` zapobiega ponownemu przetwarzaniu po przewinięciu.

## 5. Cooldown

MVP może używać zakresu losowanego z konfiguracji, np. 2–6 sekund.

Randomizacja służy rozłożeniu obciążenia i unikaniu serii natychmiastowych kliknięć. Nie należy przedstawiać jej jako gwarancji niewykrywalności.

## 6. Limity bezpieczeństwa

- maksymalna liczba Kudos na uruchomienie,
- maksymalna liczba przewinięć,
- maksymalny czas całego zadania,
- liczba kolejnych błędów przed przerwaniem,
- brak ponownego kliknięcia przycisku w stanie aktywnym.

## 7. Tryb testowy

Tryb testowy:

- skanuje ten sam feed,
- rozpoznaje kandydatów,
- nie wykonuje kliknięć,
- raportuje przewidywaną liczbę Kudos,
- nie zmienia stanu Stravy.

## 8. Reakcja na zmiany UI

Jeśli liczba znalezionych kart wynosi zero mimo poprawnej sesji:

- zapisz screenshot,
- zapisz HTML wybranego fragmentu tylko w trybie debug,
- zakończ jako `failed`,
- nie próbuj klikać na podstawie luźnych dopasowań.
