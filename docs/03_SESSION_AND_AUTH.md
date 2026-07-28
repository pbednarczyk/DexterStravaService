# 03. Sesja i autentykacja

## 1. Główna decyzja

Autentykacja bazuje na istniejącej sesji zapisanej w trwałym profilu Chromium.

```ts
chromium.launchPersistentContext(profilePath, options);
```

Nie używamy osobnego pliku z wyeksportowanymi cookies jako podstawowego mechanizmu. Cały profil lepiej zachowuje cookies, local storage i pozostały stan przeglądarki.

## 2. Pierwsze logowanie

1. Operator zatrzymuje automatyczne zadania.
2. Uruchamia komendę `login`.
3. Chromium startuje w trybie headed na profilu produkcyjnym.
4. Operator ręcznie loguje się do Stravy.
5. Operator sprawdza, czy feed jest widoczny.
6. Zamyka przeglądarkę kontrolowanym mechanizmem serwisu.
7. Serwis zapisuje stan profilu na wolumenie.
8. Test sesji uruchamia się ponownie w nowym kontekście.

## 3. Wykrywanie sesji

Nie należy opierać się na jednym kruchym selektorze.

Sesję uznajemy za poprawną, gdy jednocześnie:

- aktualny URL nie wskazuje strony logowania,
- nie ma formularza logowania,
- istnieje element nawigacji lub feedu dostępny dla zalogowanego użytkownika.

Sesję uznajemy za nieważną, gdy:

- nastąpi przekierowanie do logowania,
- pojawi się formularz logowania,
- Strava zwróci stronę wymagającą ponownej weryfikacji,
- oczekiwane elementy nie pojawią się w określonym czasie i URL wskazuje problem autentykacyjny.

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

## 7. Czego nie robimy

- nie zapisujemy hasła,
- nie automatyzujemy 2FA,
- nie obchodzimy CAPTCHA,
- nie generujemy wielu profili,
- nie logujemy się ponownie przy każdym zadaniu,
- nie rotujemy losowo fingerprintu,
- nie używamy chmurowych runnerów z nowym IP przy każdym uruchomieniu.
