Pracujesz nad repozytorium:

`https://github.com/pbednarczyk/DexterStravaService`

Etapy 1, 2 i 3 są zakończone.

Aktualnie projekt posiada:

- Node.js + TypeScript,
- Fastify,
- konfigurację walidowaną przez Zod,
- logger Pino,
- testy Vitest,
- Docker i Docker Compose,
- działający endpoint `GET /health`,
- Playwright,
- Browser Engine oparty o `chromium.launchPersistentContext()`,
- trwały profil Chromium,
- tryb headed i headless,
- screenshoty diagnostyczne,
- blokadę równoległego użycia profilu,
- CLI `npm run session:login`,
- test trwałości profilu.

## Najpierw przeczytaj

1. `README.md`
2. `docs/00_PROJECT_BRIEF.md`
3. `docs/01_ARCHITECTURE.md`
4. `docs/02_REQUIREMENTS.md`
5. `docs/03_SESSION_AND_AUTH.md`
6. `docs/07_TESTING_AND_SECURITY.md`
7. `docs/08_ROADMAP.md`
8. `src/browser/browser-engine.ts`
9. `src/cli/session-login.ts`
10. `src/config/schema.ts`

# Aktualne zadanie

Zrealizuj wyłącznie:

# Etap 4: Session Manager

Celem etapu jest określenie, czy profil Chromium posiada poprawną, zalogowaną sesję Stravy.

Nie implementuj jeszcze skanowania feedu ani rozdawania Kudos.

## Zakres prac

### 1. Utwórz Session Manager

Proponowana struktura:

```text
src/session/
  session-manager.ts
  session-state.ts
  session-result.ts
  session-errors.ts
```

Session Manager powinien korzystać z istniejącego `BrowserEngine`.

Nie uruchamiaj Chromium bezpośrednio z modułu Session Manager.

### 2. Model stanu sesji

Dodaj jawny typ:

```ts
type SessionState =
  "unknown" | "checking" | "authenticated" | "login_required" | "verification_required" | "error";
```

Możesz użyć enuma lub union type, zgodnie ze stylem projektu.

Dodaj wynik sprawdzenia:

```ts
type SessionCheckResult = {
  state: SessionState;
  checkedAt: string;
  currentUrl: string;
  reason?: string;
};
```

Nie zapisuj w wyniku:

- cookies,
- tokenów,
- zawartości localStorage,
- pełnego HTML strony,
- danych logowania.

### 3. Sprawdzanie sesji

Session Manager powinien:

1. uruchomić Browser Engine,
2. otworzyć stronę Stravy dostępną dla zalogowanego użytkownika,
3. poczekać na zakończenie przekierowań,
4. określić stan sesji,
5. zwrócić `SessionCheckResult`,
6. zamknąć Browser Engine w bloku `finally`.

Preferowany URL startowy:

```text
https://www.strava.com/dashboard
```

Jeżeli Strava używa innego stabilnego URL dla głównego feedu, można użyć lepszego odpowiednika, ale decyzję opisz w dokumentacji.

## 4. Detekcja `authenticated`

Nie opieraj się na jednym selektorze.

Sesję uznaj za zalogowaną, gdy spełnione są co najmniej dwa niezależne sygnały, na przykład:

- URL nie wskazuje `/login`,
- brak formularza logowania,
- widoczny jest element nawigacji użytkownika,
- widoczna jest struktura feedu,
- strona zawiera element dostępny tylko po zalogowaniu.

Selektory Stravy umieść w jednym pliku:

```text
src/strava/selectors.ts
```

Na tym etapie plik może zawierać wyłącznie selektory potrzebne do detekcji sesji.

Nie dodawaj jeszcze selektorów kart aktywności ani Kudos.

### 5. Detekcja `login_required`

Stan `login_required` powinien zostać zwrócony, gdy:

- nastąpi przekierowanie na `/login`,
- widoczny jest formularz logowania,
- widoczny jest przycisk lub formularz logowania,
- strona jednoznacznie wymaga zalogowania.

Nie próbuj automatycznie logować użytkownika.

Nie wpisuj loginu ani hasła.

### 6. Detekcja `verification_required`

Dodaj stan `verification_required` dla sytuacji takich jak:

- dodatkowa weryfikacja konta,
- CAPTCHA,
- challenge bezpieczeństwa,
- ekran potwierdzenia logowania,
- nietypowa blokada bezpieczeństwa.

Nie próbuj obchodzić żadnego z tych ekranów.

W takiej sytuacji:

- wykonaj screenshot diagnostyczny,
- zwróć `verification_required`,
- zakończ sprawdzanie.

### 7. Niepewny stan

Jeżeli nie można jednoznacznie stwierdzić stanu sesji:

- nie zakładaj, że użytkownik jest zalogowany,
- wykonaj screenshot,
- zwróć `error` albo dedykowany bezpieczny stan,
- zapisz krótki powód,
- nie zapisuj pełnego HTML.

Zasada:

> brak pewności oznacza brak zgody na dalszą automatyzację.

### 8. Endpoint REST

Dodaj:

```http
POST /api/v1/session/check
```

Endpoint powinien:

- uruchomić Session Manager,
- zwrócić wynik sprawdzenia,
- nie wymagać żadnych danych w body,
- nie uruchamiać ręcznego logowania,
- nie pozostawiać otwartego Chromium.

Przykładowa odpowiedź:

```json
{
  "state": "authenticated",
  "checkedAt": "2026-08-02T00:00:00+02:00",
  "currentUrl": "https://www.strava.com/dashboard"
}
```

Przy `login_required` endpoint nadal może zwrócić HTTP `200`, ponieważ jest to poprawny wynik diagnostyczny, a nie błąd techniczny.

Przy błędzie technicznym użyj odpowiedniego kodu `5xx`.

### 9. Status aplikacji

Rozszerz wewnętrzny stan aplikacji o ostatni wynik sprawdzenia sesji.

Jeśli istnieje już endpoint statusu, dodaj do niego:

```json
{
  "session": {
    "state": "authenticated",
    "checkedAt": "..."
  }
}
```

Jeżeli endpoint statusu nie istnieje jeszcze w aktualnym kodzie, nie twórz pełnego systemu statusów z Etapu 7. Wystarczy zachować ostatni wynik w prostym serwisie in-memory albo pominąć ten podpunkt i jasno to opisać.

### 10. CLI do sprawdzania sesji

Dodaj komendę:

```bash
npm run session:check
```

Powinna:

- uruchomić Session Manager,
- wypisać czytelny wynik,
- zakończyć kodem `0` dla `authenticated`,
- zakończyć kodem `2` dla `login_required`,
- zakończyć kodem `3` dla `verification_required`,
- zakończyć kodem `1` dla błędu technicznego.

Nie wyświetlaj cookies ani danych przeglądarki.

### 11. Logowanie

Loguj:

- rozpoczęcie sprawdzania,
- wynik sprawdzania,
- aktualny host i bezpieczną część URL,
- czas trwania,
- powód niepowodzenia.

Nie loguj:

- cookies,
- nagłówków autoryzacyjnych,
- localStorage,
- tokenów,
- treści formularzy,
- danych użytkownika.

### 12. Screenshoty

Screenshot wykonuj tylko dla:

- `verification_required`,
- niejednoznacznego stanu,
- błędu technicznego po załadowaniu strony.

Nie wykonuj screenshotu dla normalnego:

- `authenticated`,
- `login_required`.

### 13. Testy jednostkowe

Dodaj testy dla:

- rozpoznania URL logowania,
- rozpoznania URL dashboardu,
- mapowania sygnałów na `authenticated`,
- mapowania sygnałów na `login_required`,
- mapowania challenge na `verification_required`,
- zachowania przy stanie niejednoznacznym,
- zamykania Browser Engine w `finally`,
- kodów wyjścia CLI.

Nie korzystaj w testach jednostkowych z prawdziwej Stravy.

### 14. Testy integracyjne

Dodaj fixture lokalnych stron HTML:

```text
tests/fixtures/
  authenticated.html
  login.html
  verification.html
  unknown.html
```

Test integracyjny powinien uruchomić lokalny serwer testowy lub użyć `page.setContent()` i potwierdzić klasyfikację stanów.

Nie wykonuj requestów do Stravy w automatycznych testach.

### 15. Test manualny

Udokumentuj ręczną procedurę:

#### Pusty profil

```bash
npm run session:check
```

Oczekiwany wynik:

```text
login_required
```

#### Profil po ręcznym logowaniu

```bash
npm run session:login
npm run session:check
```

Oczekiwany wynik:

```text
authenticated
```

#### Restart procesu

1. zaloguj się,
2. zamknij aplikację,
3. uruchom ponownie,
4. wykonaj `session:check`.

Oczekiwany wynik:

```text
authenticated
```

### 16. Dokumentacja

Zaktualizuj:

- `README.md`,
- `docs/03_SESSION_AND_AUTH.md`,
- `docs/05_INTEGRATIONS.md`,
- `docs/07_TESTING_AND_SECURITY.md`,
- `docs/08_ROADMAP.md`.

Dodaj przykłady:

```bash
npm run session:login
npm run session:check
curl -X POST http://localhost:3000/api/v1/session/check
```

# Ograniczenia

Nie implementuj jeszcze:

- skanowania feedu,
- kart aktywności,
- ID aktywności,
- scrollowania,
- trybu testowego Kudos,
- przyznawania Kudos,
- Run Coordinatora,
- schedulera,
- MQTT,
- Home Assistant,
- bazy danych,
- systemu pluginów,
- automatycznego logowania,
- przechowywania hasła,
- obchodzenia CAPTCHA lub challenge.

Nie rozpoczynaj Etapu 5.

# Kryteria akceptacji

Etap 4 jest zakończony, gdy:

- [ ] istnieje Session Manager,
- [ ] istnieje jawny model `SessionState`,
- [ ] istnieje `SessionCheckResult`,
- [ ] pusty profil zwraca `login_required`,
- [ ] zalogowany profil zwraca `authenticated`,
- [ ] challenge zwraca `verification_required`,
- [ ] niejednoznaczny ekran nie jest uznawany za zalogowany,
- [ ] Session Manager zawsze zamyka Browser Engine,
- [ ] istnieje `POST /api/v1/session/check`,
- [ ] istnieje `npm run session:check`,
- [ ] logi nie zawierają danych sesji,
- [ ] screenshot powstaje dla stanów nietypowych,
- [ ] testy jednostkowe przechodzą,
- [ ] testy integracyjne nie korzystają z internetu,
- [ ] build przechodzi,
- [ ] kontener startuje,
- [ ] healthcheck nadal odpowiada,
- [ ] dokumentacja została zaktualizowana,
- [ ] checklista Etapu 4 została odhaczona.

# Definition of Done

Wykonaj:

```bash
npm run lint
npm run format:check
npm run build
npm test
npm run session:check
docker compose build
docker compose up -d
curl http://localhost:3000/health
curl -X POST http://localhost:3000/api/v1/session/check
docker compose down
```

Jeżeli `npm run session:check` wymaga istniejącego profilu lub zwróci kod `2`, jest to poprawne dla pustego profilu. Opisz wynik zamiast traktować go jako błąd implementacji.

# Raport końcowy

Po wykonaniu podaj:

1. listę zmienionych plików,
2. opis sposobu klasyfikacji sesji,
3. użyte sygnały i selektory,
4. wynik dla pustego profilu,
5. wynik dla zalogowanego profilu, jeśli został przetestowany,
6. wynik testów,
7. wynik buildu,
8. wynik kontenera i healthchecku,
9. wynik endpointu session check,
10. checklistę Etapu 4,
11. problemy lub ryzyka.

Nie rozpoczynaj Etapu 5.
