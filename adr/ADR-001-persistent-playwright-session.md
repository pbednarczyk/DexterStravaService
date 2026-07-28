# ADR-001: Playwright Persistent Context

- Status: zaakceptowane
- Data: 2026-07-28

## Kontekst

Automatyzacja wymaga zalogowanej sesji Stravy. Ponowne logowanie przy każdym uruchomieniu zwiększa ryzyko blokady i jest niepotrzebne.

## Decyzja

Używamy Playwright i `launchPersistentContext()` z profilem przechowywanym na trwałym wolumenie.

## Konsekwencje

### Zalety

- brak logowania przy każdym zadaniu,
- zachowanie cookies i local storage,
- naturalny proces ręcznego odnowienia sesji,
- prostsze przenoszenie wraz z profilem.

### Wady

- profil zawiera dane wrażliwe,
- nie może być używany równolegle,
- migracja między architekturami lub wersjami Chromium może czasem wymagać ponownego logowania.

## Odrzucone rozwiązania

- login i hasło w skrypcie,
- świeży browser context przy każdym zadaniu,
- GitHub Actions,
- eksport pojedynczego cookie jako główny mechanizm.
