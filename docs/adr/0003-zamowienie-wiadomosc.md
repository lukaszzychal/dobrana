# 0003. Zamówienie jako gotowa wiadomość (WhatsApp/e-mail), bez backendu

- Status: accepted (wybór autora 2026-10-29; zatwierdzone na bramce 2, 2026-10-29)
- Data: 2026-10-29

## Kontekst
Prompt i BRIEF.md wykluczają bazę, panel i płatności w K1; zamówienie ma kończyć się prostym zapytaniem. Nie chcemy przechowywać danych osobowych na serwerze demonstracyjnym.

## Decyzja
Ścieżka kończy się ekranem wyniku z: wybranym bukietem, edytowalną podpowiedzią na bilecik i **gotową wiadomością do zamówienia**. Akcje: kopiowanie do schowka, link `wa.me` z tekstem w parametrze, alternatywnie `mailto:`.
- Budowa wiadomości w osobnej, testowanej funkcji (`buildOrderMessage`), bez efektów ubocznych.
- Numer WhatsApp i e-mail z konfiguracji; na demie wartości przykładowe, z widocznym komunikatem „nic nie zostanie wysłane”.
- Brak zapisu odpowiedzi, brak cookies i brak analityki w K1 (analityka tylko za flagą, wyłączona).

## Konsekwencje
- Zero kosztów utrzymania i brak danych osobowych po stronie serwera; prosta polityka prywatności.
- Zamówienie nie trafia do żadnego systemu: obsługa jest ręczna (zakres K2: sloty dostawy, płatność sandbox, panel florysty).
- Długi tekst w parametrze `wa.me` może zostać obcięty; wiadomość trzymamy zwięzłą i zawsze dajemy opcję kopiowania.

## Rozważane alternatywy
1. Formularz z wysyłką (funkcja Cloudflare lub usługa formularzy): wygodniejszy dla właściciela, ale wymaga backendu lub usługi zewnętrznej, ochrony przed spamem, zgód i wzmianki w polityce prywatności.
2. Koszyk i płatność sandbox: to zakres K2, wymaga backendu i bazy.

## Autorstwo
- Pisze autor osobiście: treści szablonów podpowiedzi na bilecik i wiadomości (lub wybiera spośród propozycji agenta).
- AI może wygenerować: funkcję budowania wiadomości, testy (znaki specjalne, długość), widok wyniku, konfigurację, dokumentację.

## Własnymi słowami (do uzupełnienia przez autora; przygotowanie do rozmowy)
-
