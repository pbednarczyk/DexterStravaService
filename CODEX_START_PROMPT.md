Pracujesz nad repozytorium **DEXTER Strava Service**:

`https://github.com/pbednarczyk/DexterStravaService`

Etap 2 został zakończony sukcesem:

- aplikacja Node.js + TypeScript działa,
- Fastify startuje,
- konfiguracja jest walidowana,
- logger działa,
- testy działają,
- obraz Docker się buduje,
- kontener startuje,
- `GET /health` odpowiada poprawnie.

## Najpierw przeczytaj

1. `README.md`
2. `docs/00_PROJECT_BRIEF.md`
3. `docs/01_ARCHITECTURE.md`
4. `docs/02_REQUIREMENTS.md`
5. `docs/03_SESSION_AND_AUTH.md`
6. `docs/06_DEPLOYMENT.md`
7. `docs/07_TESTING_AND_SECURITY.md`
8. `docs/08_ROADMAP.md`
9. `adr/ADR-001-persistent-playwright-session.md`

## Aktualne zadanie

Zrealizuj wyłącznie:

# Etap 3: Browser Engine

Celem etapu jest przygotowanie warstwy Playwright, która uruchamia Chromium z trwałym profilem użytkownika oraz umożliwia ręczne zalogowanie do Stravy.

Na tym etapie nie implementuj jeszcze wykrywania sesji ani skanowania feedu.

## Zakres prac

### 1. Instalacja Playwright

Dodaj Playwright jako zależność projektu.

Użyj Chromium dostarczanego i zarządzanego przez Playwright.

Dockerfile musi zostać dostosowany tak, aby obraz zawierał:

- Chromium,
- biblioteki systemowe wymagane przez Playwright,
- wszystkie zależności aplikacji.

Preferuj oficjalny obraz Playwright albo wieloetapowy Dockerfile bazujący na kompatybilnym obrazie Microsoft Playwright.

Nie używaj Alpine dla runtime z Chromium, jeśli powoduje to problemy kompatybilności.

### 2. Browser Engine

Utwórz moduł odpowiedzialny za uruchamianie przeglądarki.

Proponowana lokalizacja:

```text
src/browser/
  browser-engine.ts
  browser-options.ts
  browser-errors.ts
```

Browser Engine powinien:

- używać `chromium.launchPersistentContext()`,
- korzystać z katalogu profilu określonego w konfiguracji,
- obsługiwać tryb `headless: true/false`,
- ustawiać timeout nawigacji,
- umożliwiać otwarcie pojedynczej strony,
- poprawnie zamykać context,
- zabezpieczać przed równoległym użyciem tego samego profilu,
- logować start i zamknięcie Chromium,
- nie logować cookies ani danych sesji.

### 3. Trwały profil Chromium

Dodaj konfigurację:

```yaml
browser:
  headless: true
  profilePath: /app/data/browser-profile
  navigationTimeoutMs: 30000
  viewport:
    width: 1440
    height: 900
```

Wymagania:

- katalog profilu musi być tworzony automatycznie,
- profil musi być zapisywany na trwałym wolumenie,
- restart kontenera nie może usuwać profilu,
- `data/browser-profile` musi pozostać poza Git,
- Docker Compose musi montować ten katalog jako wolumen.

### 4. Tryb ręcznego logowania

Dodaj komendę CLI:

```bash
npm run session:login
```

Komenda powinna:

1. uruchomić Chromium z tym samym trwałym profilem,
2. działać w trybie headed,
3. otworzyć:

```text
https://www.strava.com/login
```

4. pozostawić przeglądarkę otwartą do momentu działania operatora,
5. pozwolić użytkownikowi zalogować się ręcznie,
6. nie wpisywać loginu ani hasła,
7. nie automatyzować 2FA,
8. nie próbować obchodzić CAPTCHA,
9. po zamknięciu przeglądarki poprawnie zamknąć context i proces.

Komenda może zakończyć się po:

- ręcznym zamknięciu okna,
- naciśnięciu Enter w terminalu,
- odebraniu `SIGINT`,
- odebraniu `SIGTERM`.

Wybierz najprostsze stabilne rozwiązanie i opisz je w README.

### 5. Tryb lokalny i Docker

Tryb headed musi być możliwy do uruchomienia lokalnie podczas developmentu.

W Dockerze na tym etapie wystarczy poprawne działanie trybu headless.

Nie implementuj teraz:

- VNC,
- noVNC,
- remote browser dashboard,
- Chrome DevTools Proxy,
- webowego ekranu logowania.

Ręczne logowanie może być wykonane lokalnie poza Dockerem, pod warunkiem że używa tego samego katalogu profilu, który potem zostanie zamontowany do kontenera.

Udokumentuj dokładny proces:

```text
lokalne logowanie → zapis profilu → uruchomienie kontenera z tym profilem
```

### 6. Screenshot diagnostyczny

Browser Engine powinien udostępniać metodę wykonania screenshotu.

Przykładowo:

```ts
takeScreenshot(page, reason);
```

Wymagania:

- screenshoty zapisywane w `/app/data/screenshots`,
- nazwa zawiera timestamp i bezpieczną nazwę powodu,
- katalog jest tworzony automatycznie,
- screenshot nie jest wykonywany automatycznie przy każdym uruchomieniu,
- metoda zostanie wykorzystana w późniejszych etapach.

### 7. Graceful shutdown

Przy `SIGINT` i `SIGTERM`:

- aktywny Browser Context musi zostać zamknięty,
- proces Chromium nie może zostać osierocony,
- aplikacja powinna zakończyć się kontrolowanie.

Nie implementuj jeszcze Run Coordinatora z Etapu 7. Wystarczy prosty mechanizm lifecycle dla Browser Engine.

### 8. Testy

Dodaj testy jednostkowe dla logiki niezależnej od prawdziwego Chromium, w szczególności:

- budowanie opcji browsera,
- walidacja ścieżek,
- generowanie nazw screenshotów,
- blokada ponownego uruchomienia Browser Engine,
- poprawne resetowanie stanu po zamknięciu.

Dodaj co najmniej jeden test integracyjny Playwright, który:

1. uruchamia persistent context w katalogu tymczasowym,
2. otwiera lokalną stronę lub `about:blank`,
3. zapisuje prostą wartość do localStorage albo cookie,
4. zamyka context,
5. ponownie uruchamia context na tym samym katalogu,
6. potwierdza zachowanie wartości.

Test nie może korzystać ze Stravy ani wymagać internetu.

### 9. Dokumentacja

Zaktualizuj:

- `README.md`,
- `config/config.example.yaml`,
- `.env.example`, jeśli będzie potrzebne,
- `docs/03_SESSION_AND_AUTH.md`,
- `docs/06_DEPLOYMENT.md`,
- `docs/08_ROADMAP.md`.

Dodaj instrukcję:

- instalacji przeglądarki Playwright,
- uruchomienia trybu headed lokalnie,
- wykonania ręcznego logowania,
- przechowywania profilu,
- uruchomienia kontenera z istniejącym profilem.

## Ograniczenia

Nie implementuj jeszcze:

- sprawdzania, czy użytkownik jest zalogowany,
- rozpoznawania formularza logowania,
- endpointu `POST /api/v1/session/check`,
- otwierania feedu,
- selektorów Stravy,
- rozdawania Kudos,
- schedulera,
- MQTT,
- integracji Home Assistant,
- bazy danych,
- systemu pluginów,
- własnego event busa,
- automatycznego logowania,
- przechowywania loginu lub hasła.

Nie zmieniaj istniejącego endpointu `/health`, poza ewentualnym dodaniem bezpiecznej informacji o dostępności Browser Engine.

## Kryteria akceptacji

Etap 3 jest zakończony, gdy:

- [ ] Playwright jest zainstalowany,
- [ ] Chromium uruchamia się przez Browser Engine,
- [ ] wykorzystywany jest `launchPersistentContext()`,
- [ ] profil znajduje się w trwałym katalogu,
- [ ] tryb headed działa lokalnie,
- [ ] tryb headless działa w Dockerze,
- [ ] istnieje komenda `npm run session:login`,
- [ ] ręczne logowanie nie wymaga przechowywania hasła,
- [ ] restart Browser Context zachowuje localStorage lub cookie,
- [ ] screenshot diagnostyczny może zostać zapisany,
- [ ] Browser Context zamyka się przy shutdownie,
- [ ] równoległe użycie Browser Engine jest zablokowane,
- [ ] build przechodzi,
- [ ] testy przechodzą,
- [ ] kontener startuje,
- [ ] istniejący healthcheck nadal odpowiada,
- [ ] dokumentacja i checklista Etapu 3 są zaktualizowane.

## Definition of Done

Przed zakończeniem wykonaj:

```bash
npm run lint
npm run format:check
npm run build
npm test
docker compose build
docker compose up -d
curl http://localhost:3000/health
docker compose down
```

Jeżeli nazwy skryptów w repozytorium są inne, użyj istniejących odpowiedników i wyjaśnij różnicę.

## Oczekiwany raport końcowy

Po wykonaniu podaj:

1. listę utworzonych i zmienionych plików,
2. krótki opis architektury Browser Engine,
3. komendy ręcznego logowania,
4. sposób przeniesienia profilu do Dockera,
5. wyniki lintowania, buildu i testów,
6. wynik testu trwałości profilu,
7. wynik budowania i uruchomienia kontenera,
8. wynik healthchecku,
9. checklistę Etapu 3,
10. zauważone problemy lub decyzje wymagające uwagi.

Nie rozpoczynaj Etapu 4.
