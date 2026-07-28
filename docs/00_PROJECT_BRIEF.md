# 00. Brief projektu

## 1. Nazwa

**DEXTER Strava Service**  
Nazwa techniczna kontenera i pakietu: `dexter-strava`

## 2. Cel

Zbudować niewielki, lokalny serwis, który automatyzuje rozdawanie Kudos na Stravie bez konieczności pozostawiania otwartej przeglądarki użytkownika.

Serwis ma być kolejnym modułem środowiska DEXTER i współpracować z Home Assistant poprzez REST i MQTT.

## 3. Problem

Oficjalne API Stravy nie udostępnia publicznego mechanizmu przyznawania Kudos. Dotychczasowa wtyczka wykonuje akcje w aktywnej, zalogowanej przeglądarce, ale:

- wymaga komputera i otwartej Stravy,
- nie działa wygodnie z iPhone'a,
- nie nadaje się do stałego harmonogramu,
- jest zależna od interfejsu rozszerzenia.

Wcześniejsza próba automatyzacji logowała się ponownie przy kolejnych uruchomieniach, co doprowadziło do czasowej blokady. Nowy projekt musi opierać się na jednej, trwałej sesji.

## 4. Użytkownik docelowy

Pierwszym i głównym użytkownikiem jest właściciel projektu. Na etapie MVP nie projektujemy systemu SaaS ani obsługi wielu kont.

## 5. Główne przypadki użycia

### UC-01: ręczne uruchomienie

Użytkownik naciska przycisk w Home Assistant. Serwis skanuje feed i przyznaje Kudos zgodnie z konfiguracją.

### UC-02: uruchomienie cykliczne

Scheduler uruchamia proces w określonych godzinach albo co określony interwał.

### UC-03: uruchomienie z iPhone'a

Użytkownik korzysta z aplikacji Home Assistant, widżetu, automatyzacji lub Skrótu Siri, który wywołuje serwis HA.

### UC-04: wygaśnięta sesja

Serwis wykrywa ekran logowania lub brak elementów dostępnych tylko dla zalogowanego użytkownika, przerywa operację i publikuje stan `login_required`.

### UC-05: ręczne odnowienie sesji

Użytkownik uruchamia przeglądarkę w trybie headed na tym samym profilu, loguje się ręcznie i zamyka ją. Kolejne zadania korzystają z odnowionej sesji.

## 6. Zakres funkcjonalny MVP

- jedno konto Strava,
- jeden trwały profil Chromium,
- jedna instancja zadania naraz,
- skan feedu głównego,
- kliknięcie przycisków Kudos,
- limit Kudos na pojedyncze uruchomienie,
- cooldown pomiędzy kliknięciami,
- tryb testowy bez klikania,
- REST API,
- scheduler,
- MQTT,
- podstawowe sensory Home Assistant,
- logi,
- healthcheck,
- Docker.

## 7. Ograniczenia

- automatyzacja UI może przestać działać po zmianach interfejsu Stravy,
- korzystanie z niej może być niezgodne z warunkami Stravy,
- nie implementujemy obchodzenia zabezpieczeń,
- projekt nie gwarantuje braku blokad,
- selektory muszą być łatwe do aktualizacji,
- działania mają być oszczędne i ograniczone.

## 8. Kryterium sukcesu MVP

Projekt jest użyteczny, gdy:

1. użytkownik raz loguje się ręcznie,
2. restart kontenera nie usuwa sesji,
3. ręczne `POST /api/v1/runs` rozpoczyna skan,
4. serwis przyznaje Kudos bez ponownego logowania,
5. HA pokazuje status i pozwala uruchomić zadanie,
6. scheduler może wykonać zadanie automatycznie,
7. wygasła sesja powoduje czytelny komunikat, a nie serię prób logowania.

## 9. Zasada rozwoju

Najpierw działający, mały przepływ end-to-end. Dopiero potem refaktoryzacja i rozszerzenia.
