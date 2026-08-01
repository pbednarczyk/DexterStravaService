# 06. Uruchomienie i sprzęt

## 1. Rekomendowana kolejność

### Etap developerski

Komputer stacjonarny z Windows 11 i Docker Desktop.

Powody:

- szybkie budowanie obrazu,
- łatwy tryb headed,
- łatwe debugowanie selektorów,
- wygodna inspekcja Playwright.

### Etap produkcyjny

Po potwierdzeniu działania:

1. Raspberry Pi używane przez Home Assistant, jeśli ma Docker/Supervised i wystarczające zasoby,
2. osobne Raspberry Pi 4/5,
3. mini-PC jako rozwiązanie docelowe przy większej liczbie usług.

## 2. Ważne rozróżnienie Home Assistant

### Home Assistant OS

Nie pozwala swobodnie uruchamiać zwykłego `docker-compose` obok HA. Serwis trzeba wtedy:

- przygotować jako add-on,
- albo uruchomić na osobnym hoście.

### Home Assistant Container / Supervised

Można uruchomić osobny kontener, o ile host i sposób instalacji to umożliwiają.

Przed wyborem hosta należy ustalić:

- model Raspberry Pi,
- ilość RAM,
- typ instalacji Home Assistant,
- wolne miejsce,
- architekturę CPU,
- bieżące obciążenie.

## 3. Szacowane zasoby

Podczas bezczynności:

- proces Node: zwykle poniżej 150 MB RAM,
- minimalne użycie CPU.

Podczas zadania:

- Chromium: orientacyjnie 300–800 MB RAM,
- chwilowe większe użycie CPU,
- czas działania od kilkudziesięciu sekund do kilku minut.

Wartości trzeba potwierdzić pomiarem na gotowym obrazie ARM64.

## 4. Minimalne wymagania

- 2 GB RAM dla osobnego lekkiego hosta, lepiej 4 GB,
- około 2 GB wolnego miejsca na obraz i przeglądarkę,
- dodatkowe miejsce na profil i logi,
- stabilna sieć,
- poprawny czas systemowy,
- architektura `amd64` lub `arm64`.

Stare Raspberry Pi 3 może być zbyt ciasne i wolne dla współczesnego Chromium.

## 5. Docker Compose, szkic

```yaml
services:
  dexter-strava:
    build: .
    container_name: dexter-strava
    restart: unless-stopped
    environment:
      TZ: Europe/Warsaw
      CONFIG_PATH: /app/config/config.yaml
      BROWSER_HEADLESS: "true"
      API_TOKEN: ${DEXTER_STRAVA_API_TOKEN}
      MQTT_PASSWORD: ${MQTT_PASSWORD}
    volumes:
      - ./config:/app/config:ro
      - ./data/browser-profile:/app/data/browser-profile
      - ./data/screenshots:/app/data/screenshots
      - ./logs:/app/logs
    ports:
      - "3000:3000"
```

## 6. Konfiguracja, szkic

```yaml
browser:
  headless: true
  profilePath: /app/data/browser-profile
  navigationTimeoutMs: 30000
  viewport:
    width: 1440
    height: 900

kudos:
  enabled: true
  testMode: true
  maxPerRun: 30
  cooldownMinMs: 2000
  cooldownMaxMs: 6000
  maxScrolls: 20
  emptyScrollLimit: 3

scheduler:
  enabled: false
  timezone: Europe/Warsaw
  cron:
    - "15 9 * * *"
    - "40 13 * * *"
    - "20 18 * * *"

api:
  host: 0.0.0.0
  port: 3000

mqtt:
  enabled: true
  url: mqtt://mosquitto:1883
  topicPrefix: dexter/strava
```

## 7. Ręczne logowanie i profil

Etap 3 zakłada najprostszy przepływ:

1. lokalnie zainstaluj Chromium Playwrighta:

```bash
npm install
npx playwright install chromium
```

2. uruchom headed Chromium z trwałym profilem:

```bash
BROWSER_HEADLESS=false BROWSER_PROFILE_PATH=./data/browser-profile npm run session:login
```

PowerShell na Windows:

```powershell
$env:BROWSER_HEADLESS = "false"
$env:BROWSER_PROFILE_PATH = "./data/browser-profile"
npm run session:login
```

3. zaloguj się ręcznie do Stravy,
4. zamknij okno albo naciśnij Enter w terminalu,
5. uruchom kontener:

```bash
docker compose up --build
```

`docker-compose.yml` montuje `./data/browser-profile` jako
`/app/data/browser-profile`, więc kontener korzysta z profilu przygotowanego
lokalnie. W Dockerze na tym etapie wspierany jest tryb headless. Nie ma VNC,
noVNC, zdalnego dashboardu ani automatycznego logowania.

## 8. Migracja pomiędzy hostami

1. zatrzymaj kontener,
2. skopiuj konfigurację,
3. skopiuj katalog `browser-profile`,
4. skopiuj `.env` bez publikowania,
5. uruchom obraz na nowym hoście,
6. sprawdź sesję,
7. wykonaj run w test mode,
8. dopiero potem włącz scheduler.
