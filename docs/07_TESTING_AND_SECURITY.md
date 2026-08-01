# 07. Testy i bezpieczeństwo

## 1. Testy jednostkowe

- walidacja konfiguracji,
- losowanie cooldownu w granicach,
- reguły zatrzymania skanu,
- mapowanie RunResult do MQTT,
- blokada równoległych zadań,
- maskowanie sekretów w logach.
- klasyfikacja sesji Stravy na podstawie bezpiecznych sygnałów,
- kody wyjścia CLI `session:check`.

## 2. Testy integracyjne lokalne

Z użyciem przygotowanych fixture HTML, bez wykonywania akcji na Stravie:

- karta bez Kudos,
- karta z przyznanym Kudos,
- kilka kart,
- brak feedu,
- ekran logowania,
- zmiana tekstu przycisku,
- duplikat aktywności po scrollu.

Dla Browser Engine test integracyjny uruchamia Playwright Persistent Context w
katalogu tymczasowym, otwiera lokalną stronę HTTP i potwierdza zachowanie
`localStorage` po restarcie contextu. Test nie korzysta ze Stravy ani internetu.

Dla Session Managera testy używają lokalnych fixture HTML:

- `authenticated.html`,
- `login.html`,
- `verification.html`,
- `unknown.html`.

Automatyczne testy nie wykonują requestów do Stravy. Realne sprawdzenie profilu
jest testem manualnym przez `npm run session:check`.

## 3. Testy end-to-end

Wykonywane ręcznie:

### E2E-01 Persistent session

- zaloguj się,
- zamknij kontener,
- uruchom ponownie,
- potwierdź brak logowania.

### E2E-02 Test mode

- uruchom skan,
- potwierdź wykrycie kandydatów,
- potwierdź brak zmian na Stravie.

### E2E-03 Live mode z limitem 1

- ustaw limit 1,
- uruchom zadanie,
- potwierdź dokładnie jedno kliknięcie.

### E2E-04 Wygaśnięta sesja

- użyj pustego profilu,
- uruchom `npm run session:check`,
- potwierdź `login_required`,
- potwierdź brak prób wpisania danych.

### E2E-05 Home Assistant

- uruchom przyciskiem,
- sprawdź sensory,
- sprawdź push po wygaśnięciu sesji.

## 4. Testy awaryjne

- restart kontenera w trakcie skanu,
- timeout Stravy,
- brak internetu,
- niedostępny broker MQTT,
- API wywołane dwa razy,
- uszkodzony katalog profilu,
- brak praw zapisu do screenshots.

## 5. Bezpieczeństwo

- API chronione tokenem,
- brak wystawiania portu do internetu,
- sekrety w `.env` lub secrets hosta,
- profil poza repozytorium,
- logi bez cookies,
- screenshoty traktowane jako dane prywatne i zapisywane poza repozytorium,
- ograniczone prawa katalogów,
- obrazy bazowe regularnie aktualizowane.

## 6. Zasady ostrożności wobec Stravy

- nie logować się automatycznie przy każdym zadaniu,
- nie wykonywać wielu kliknięć jednocześnie,
- nie uruchamiać z chmurowych, zmiennych adresów IP,
- zaczynać od test mode,
- pierwsze live testy z limitem 1–3,
- scheduler włączyć dopiero po kilku udanych ręcznych testach,
- przy nietypowej stronie lub blokadzie zatrzymać działanie,
- nie implementować obchodzenia zabezpieczeń.

## 7. Definition of Done dla funkcji

Funkcja jest zakończona, gdy:

- kod działa w Dockerze,
- ma obsługę błędów,
- ma test jednostkowy lub uzasadniony test manualny,
- logi nie ujawniają sekretów,
- dokumentacja konfiguracji jest aktualna,
- kryterium akceptacji zostało odhaczone.
