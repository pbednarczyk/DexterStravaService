# ADR-002: Integracja Home Assistant bez własnego add-onu na start

- Status: zaakceptowane
- Data: 2026-07-28

## Kontekst

Serwis ma być obsługiwany z Home Assistant i iPhone'a, ale własny add-on oraz pełna integracja HA zwiększają zakres MVP.

## Decyzja

MVP działa jako niezależny kontener. Integracja wykorzystuje REST command i MQTT Discovery lub ręcznie zdefiniowane sensory MQTT.

## Konsekwencje

- szybsze uruchomienie projektu,
- łatwy development na komputerze,
- łatwe przeniesienie na osobny host,
- add-on może powstać później bez zmiany logiki domenowej.
