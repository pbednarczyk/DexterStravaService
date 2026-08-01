# DEXTER Strava Service

Lokalny serwis automatyzujący rozdawanie Kudos na Stravie przy użyciu istniejącej, trwałej sesji przeglądarki.

> Status: Session Manager z Etapu 4  
> Implementacja: Fastify API, walidowana konfiguracja, logger, testy, Docker i Playwright Persistent Context  
> Zasada projektu: **better done than perfect**

## Po co powstaje

Obecny projekt `Strava-Kudos-Bomb` jest rozszerzeniem przeglądarki. Działa w kontekście już zalogowanej karty Stravy i oferuje między innymi:

- masowe rozdawanie Kudos,
- cooldown pomiędzy akcjami,
- tryb testowy,
- czyszczenie stanu,
- statystyki i powiadomienia.

DEXTER Strava Service ma przenieść tę funkcjonalność do lokalnego serwisu działającego niezależnie od komputera użytkownika i możliwego do uruchamiania:

- ręcznie z Home Assistant,
- ręcznie z iPhone'a przez Home Assistant lub Skróty,
- automatycznie według harmonogramu,
- docelowo na Raspberry Pi, mini-PC albo innym hoście Dockera.

## Najważniejsza zasada techniczna

Serwis **nie loguje się do Stravy przy każdym uruchomieniu**.

Używa Playwright `launchPersistentContext()` oraz trwałego profilu Chromium zapisanego na dysku. Użytkownik loguje się ręcznie tylko wtedy, gdy sesja nie istnieje albo wygasła.

## Zakres MVP

MVP obejmuje:

1. trwały profil Chromium,
2. ręczne logowanie do Stravy,
3. wykrycie poprawnej sesji,
4. otwarcie feedu,
5. znalezienie aktywności bez przyznanego Kudos,
6. przyznanie Kudos z limitem i cooldownem,
7. ręczne uruchomienie przez REST,
8. harmonogram,
9. podstawowe komunikaty MQTT,
10. integrację z Home Assistant.

## Poza zakresem MVP

- automatyczne komentarze,
- analiza segmentów,
- dashboard WWW,
- Grafana i InfluxDB,
- obsługa wielu kont,
- obchodzenie CAPTCHA lub innych zabezpieczeń,
- przechowywanie loginu i hasła do Stravy.

## Dokumentacja

- [Brief projektu](docs/00_PROJECT_BRIEF.md)
- [Architektura](docs/01_ARCHITECTURE.md)
- [Wymagania](docs/02_REQUIREMENTS.md)
- [Sesja i autentykacja](docs/03_SESSION_AND_AUTH.md)
- [Silnik Kudos](docs/04_KUDOS_ENGINE.md)
- [API, MQTT i Home Assistant](docs/05_INTEGRATIONS.md)
- [Uruchomienie i sprzęt](docs/06_DEPLOYMENT.md)
- [Testy i bezpieczeństwo](docs/07_TESTING_AND_SECURITY.md)
- [Roadmapa i checklista](docs/08_ROADMAP.md)
- [Prompt startowy dla Codex](CODEX_START_PROMPT.md)

## Uruchomienie szkieletu

Wymagany runtime dla lokalnego uruchomienia: Node.js LTS 22 lub nowszy.

```bash
npm install
npx playwright install chromium
npm run build
npm test
npm start
```

Healthcheck:

```bash
curl http://localhost:3000/health
```

Jeśli port `3000` jest już zajęty na hoście, uruchom Compose z innym portem:

```powershell
$env:HOST_PORT = "3100"
docker compose up --build
curl http://localhost:3100/health
```

Odpowiedź:

```json
{
  "status": "ok",
  "service": "dexter-strava"
}
```

## Uruchomienie w Dockerze

```bash
cp .env.example .env
docker compose up --build
curl http://localhost:3000/health
```

Domyślny `docker-compose.yml` montuje przykładową konfigurację z
`config/config.example.yaml` jako `/app/config/config.yaml`. Właściwy plik
`config/config.yaml` oraz `.env` są ignorowane przez Git i nie powinny zawierać
sekretów w repozytorium.

## Browser Engine i ręczne logowanie

Serwis używa Playwright `chromium.launchPersistentContext()` z profilem zapisanym
w `data/browser-profile`. Ten katalog jest ignorowany przez Git i zawiera dane
sesji, więc należy traktować go jak dane prywatne.

Lokalne ręczne logowanie:

```bash
npm install
npx playwright install chromium
cp config/config.example.yaml config/config.yaml
BROWSER_HEADLESS=false BROWSER_PROFILE_PATH=./data/browser-profile npm run session:login
```

PowerShell na Windows nie obsługuje składni `VAR=value command`. Użyj:

```powershell
npm install
npx playwright install chromium
Copy-Item config/config.example.yaml config/config.yaml
$env:BROWSER_HEADLESS = "false"
$env:BROWSER_PROFILE_PATH = "./data/browser-profile"
npm run session:login
```

Jednolinijkowo w PowerShell:

```powershell
$env:BROWSER_HEADLESS = "false"; $env:BROWSER_PROFILE_PATH = "./data/browser-profile"; npm run session:login
```

Komenda otwiera `https://www.strava.com/login` w trybie headed i czeka do
zamknięcia okna, naciśnięcia Enter w terminalu albo sygnału `SIGINT`/`SIGTERM`.
Nie wpisuje loginu ani hasła, nie automatyzuje 2FA i nie obchodzi CAPTCHA.

Proces lokalne logowanie -> kontener:

1. Uruchom `npm run session:login` lokalnie z `BROWSER_PROFILE_PATH=./data/browser-profile`.
2. Zaloguj się ręcznie w otwartym Chromium.
3. Zamknij okno lub naciśnij Enter, żeby context zamknął się kontrolowanie.
4. Uruchom kontener:

```bash
docker compose up --build
```

Compose montuje `./data/browser-profile` do `/app/data/browser-profile`, więc
kontener używa tego samego trwałego profilu. Na tym etapie Docker jest
weryfikowany w trybie headless; VNC/noVNC ani zdalny ekran logowania nie są
zaimplementowane.

Screenshoty diagnostyczne Browser Engine zapisuje w `data/screenshots` dopiero
po wywołaniu metody diagnostycznej. Nie są wykonywane automatycznie przy każdym
starcie.

## Sprawdzanie sesji Stravy

Session Manager sprawdza profil Chromium przez otwarcie:

```text
https://www.strava.com/dashboard
```

Nie loguje użytkownika, nie wpisuje danych i nie czyta cookies ani localStorage.

CLI:

```bash
npm run session:check
```

Kody wyjścia:

- `0` - `authenticated`
- `2` - `login_required`
- `3` - `verification_required`
- `1` - błąd techniczny albo niejednoznaczny stan

REST:

```bash
curl -X POST http://localhost:3000/api/v1/session/check
```

PowerShell z lokalnym profilem:

```powershell
$env:BROWSER_PROFILE_PATH = "./data/browser-profile"
npm run session:check
curl.exe -X POST http://localhost:3000/api/v1/session/check
```

Procedura manualna:

1. Pusty profil: `npm run session:check` powinien zwrócić `login_required`.
2. Odnowienie sesji: `npm run session:login`, ręczne logowanie, potem `npm run session:check`.
3. Po restarcie procesu `npm run session:check` powinien nadal zwrócić `authenticated`, jeżeli profil zawiera ważną sesję.

Screenshot diagnostyczny powstaje tylko dla `verification_required`, stanu
niejednoznacznego lub błędu technicznego po załadowaniu strony.
