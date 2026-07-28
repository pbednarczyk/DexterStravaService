# DEXTER Strava Service

Lokalny serwis automatyzujący rozdawanie Kudos na Stravie przy użyciu istniejącej, trwałej sesji przeglądarki.

> Status: szkielet aplikacji z Etapu 2  
> Implementacja: Fastify API, walidowana konfiguracja, logger, testy i Docker  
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
npm run build
npm test
npm start
```

Healthcheck:

```bash
curl http://localhost:3000/health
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
