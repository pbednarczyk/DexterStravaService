# 02. Wymagania

## Wymagania funkcjonalne

- [ ] **FR-001** Serwis uruchamia Chromium poprzez Playwright Persistent Context.
- [ ] **FR-002** Profil przeglądarki jest przechowywany poza warstwą kontenera.
- [ ] **FR-003** Użytkownik może uruchomić tryb ręcznego logowania.
- [ ] **FR-004** Serwis wykrywa poprawną sesję Stravy.
- [ ] **FR-005** Serwis wykrywa konieczność zalogowania.
- [ ] **FR-006** Serwis nie próbuje automatycznie wpisywać loginu ani hasła.
- [ ] **FR-007** Serwis otwiera główny feed Stravy.
- [ ] **FR-008** Serwis identyfikuje aktywności z dostępnym przyciskiem Kudos.
- [ ] **FR-009** Serwis pomija aktywności, którym Kudos już przyznano.
- [ ] **FR-010** Serwis może przyznać Kudos.
- [ ] **FR-011** Serwis respektuje limit Kudos na jedno uruchomienie.
- [ ] **FR-012** Serwis stosuje cooldown pomiędzy akcjami.
- [ ] **FR-013** Serwis ma tryb testowy bez klikania.
- [ ] **FR-014** Serwis kończy skan po osiągnięciu limitu przewinięć lub braku nowych aktywności.
- [ ] **FR-015** Serwis zapisuje wynik wykonania.
- [ ] **FR-016** REST API pozwala pobrać healthcheck.
- [ ] **FR-017** REST API pozwala pobrać aktualny status.
- [ ] **FR-018** REST API pozwala uruchomić zadanie.
- [ ] **FR-019** Scheduler uruchamia zadania według konfiguracji.
- [ ] **FR-020** MQTT publikuje stan serwisu i rezultat wykonania.
- [ ] **FR-021** Home Assistant może uruchomić zadanie.
- [ ] **FR-022** Home Assistant może wyświetlić stan zalogowania i wynik ostatniego zadania.
- [ ] **FR-023** Przy błędzie wykonywany jest screenshot diagnostyczny.
- [ ] **FR-024** Dwa zadania nie mogą działać równolegle.

## Wymagania niefunkcjonalne

- [ ] **NFR-001** Projekt działa w Dockerze.
- [ ] **NFR-002** Projekt obsługuje architekturę `amd64`.
- [ ] **NFR-003** Docelowo projekt powinien obsługiwać `arm64`.
- [ ] **NFR-004** Restart nie usuwa sesji.
- [ ] **NFR-005** Hasło Stravy nie jest przechowywane.
- [ ] **NFR-006** Sekrety MQTT/API nie trafiają do repozytorium.
- [ ] **NFR-007** Logi nie zawierają cookies ani nagłówków autoryzacyjnych.
- [ ] **NFR-008** Konfiguracja jest walidowana przy starcie.
- [ ] **NFR-009** Błąd jednej aktywności nie musi przerywać całego zadania.
- [ ] **NFR-010** Zmiana selektorów nie wymaga zmian w pozostałych modułach.
- [ ] **NFR-011** Serwis po zakończeniu zadania zwalnia zasoby Chromium.
- [ ] **NFR-012** API domyślnie nasłuchuje wyłącznie w sieci lokalnej lub dockerowej.
- [ ] **NFR-013** Kod ma testy jednostkowe dla logiki niezależnej od Stravy.
- [ ] **NFR-014** Każdy etap roadmapy ma kryteria akceptacji.

## Domyślne limity MVP

- maksymalnie 30 Kudos na jedno uruchomienie,
- cooldown 2–6 sekund,
- maksymalnie 20 przewinięć feedu,
- przerwanie po 3 przewinięciach bez nowych aktywności,
- timeout pojedynczej nawigacji 30 sekund,
- brak automatycznego retry logowania,
- maksymalnie 1 automatyczny retry zadania po błędzie technicznym.
