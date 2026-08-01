# 03. Sesja i autentykacja

## 1. Główna decyzja

Autentykacja bazuje na istniejącej sesji zapisanej w trwałym profilu Chromium.

```ts
chromium.launchPersistentContext(profilePath, options);
```

Nie używamy osobnego pliku z wyeksportowanymi cookies jako podstawowego mechanizmu. Cały profil lepiej zachowuje cookies, local storage i pozostały stan przeglądarki.

## 2. Pierwsze logowanie

1. Operator zatrzymuje automatyczne zadania.
2. Uruchamia komendę `npm run session:login`.
3. Chromium startuje w trybie headed na profilu produkcyjnym.
4. Operator ręcznie loguje się do Stravy.
5. Operator sprawdza, czy feed jest widoczny.
6. Zamyka przeglądarkę kontrolowanym mechanizmem serwisu.
7. Serwis zapisuje stan profilu na wolumenie.
8. Test sesji uruchamia się ponownie w nowym kontekście.

Na Etapie 3 komenda logowania nie sprawdza jeszcze, czy sesja jest poprawna. Jej
zadaniem jest tylko otwarcie headed Chromium na trwałym profilu i umożliwienie
operatorowi ręcznego logowania.

Na Etapie 4 poprawność sesji sprawdza komenda:

```bash
npm run session:check
```

oraz endpoint:

```bash
curl -X POST http://localhost:3000/api/v1/session/check
```

## 3. Wykrywanie sesji

Nie należy opierać się na jednym kruchym selektorze.

Sesję uznajemy za poprawną, gdy jednocześnie:

- aktualny URL nie wskazuje strony logowania,
- nie ma formularza logowania,
- istnieje element nawigacji lub feedu dostępny dla zalogowanego użytkownika.

Implementacja używa `https://www.strava.com/dashboard` jako URL startowego.
Stan `authenticated` wymaga co najmniej jednego silnego sygnału zalogowania
(nawigacja użytkownika, feed albo element dostępny tylko po zalogowaniu) oraz
drugiego niezależnego sygnału pomocniczego. Sam brak formularza logowania nie
wystarcza do uznania sesji za poprawną.

Sesję uznajemy za nieważną, gdy:

- nastąpi przekierowanie do logowania,
- pojawi się formularz logowania,
- Strava zwróci stronę wymagającą ponownej weryfikacji,
- oczekiwane elementy nie pojawią się w określonym czasie i URL wskazuje problem autentykacyjny.

Stan `verification_required` obejmuje CAPTCHA, challenge bezpieczeństwa i
ekrany dodatkowej weryfikacji. Serwis wykonuje wtedy screenshot diagnostyczny,
zwraca status i kończy sprawdzanie bez prób obejścia zabezpieczeń.

Stan niejednoznaczny jest klasyfikowany jako `error`, ponieważ brak pewności
oznacza brak zgody na dalszą automatyzację.

## 4. Zachowanie przy wygaśnięciu

- przerwij zadanie,
- nie klikaj dalej,
- nie ponawiaj logowania,
- ustaw `session_state=login_required`,
- opublikuj MQTT,
- zapisz ostrzeżenie,
- zwróć czytelny kod w API,
- opcjonalnie wywołaj powiadomienie HA.

## 5. Blokada profilu

Chromium blokuje profil podczas użycia. Dlatego:

- tylko jeden kontekst może korzystać z profilu,
- tryb login nie działa równolegle z zadaniem,
- awaryjny plik blokady procesu musi zostać zwolniony po kontrolowanym zamknięciu,
- po crashu serwis powinien sprawdzić, czy nie pozostał osierocony proces Chromium.

## 6. Backup

Backup profilu może być wykonywany tylko przy zamkniętym Chromium.

Profil zawiera dane wrażliwe. Backup:

- nie trafia do Git,
- powinien być przechowywany lokalnie,
- powinien mieć ograniczone prawa plików,
- może być zaszyfrowany na poziomie nośnika lub archiwum.

Domyślny lokalny katalog profilu to `data/browser-profile`, a w kontenerze
`/app/data/browser-profile`. Katalog pozostaje poza Git i powinien być montowany
jako trwały wolumen.

## 7. Czego nie robimy

- nie zapisujemy hasła,
- nie automatyzujemy 2FA,
- nie obchodzimy CAPTCHA,
- nie generujemy wielu profili,
- nie logujemy się ponownie przy każdym zadaniu,
- nie rotujemy losowo fingerprintu,
- nie używamy chmurowych runnerów z nowym IP przy każdym uruchomieniu.
