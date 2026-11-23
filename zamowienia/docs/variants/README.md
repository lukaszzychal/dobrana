# K2: makiety, runda 1 (2026-11-23)

Trzy wyraźnie różne kierunki ścieżki zamówienia: koszyk, dostawa (kod pocztowy, strefa, dzień, okno, „zamów do 14:00”), płatność testowa Stripe, potwierdzenie ze statusem. Wszystkie w stylu K1 (tokeny i fonty z `projects/kwiaciarnia`). Tylko elementy, które zbudujemy w Astro + Hono; bez ruchu (ruch to osobna oś w rundzie 2).

| Wariant | Pomysł | Plusy | Minusy |
|---|---|---|---|
| **A: jedna strona** (`a/`) | wszystko na jednym przewijanym ekranie, przyklejony pasek z sumą i „Do płatności” | najmniej kliknięć, widać całość | długa strona na telefonie; pasek zasłania część treści; błędy pokazują się daleko od przycisku |
| **B: kroki** (`b/`, `#k2`, `#k3`, `#k4`) | kreator jak w K1: krok 1 bukiet, 2 dostawa, 3 płatność; przyklejone „Wstecz / Dalej” | spójny z kreatorem K1, jedna decyzja naraz, sprawdzony wzorzec przycisków (testy Maestro K1), łatwe testy E2E krok po kroku | więcej kliknięć; całość widać tylko w małym pasku podsumowania |
| **C: dwie kolumny i bilecik** (`c/`) | na komputerze formularz obok podsumowania w formie bileciku („Dla Mamy · dziś 12–14” i treść karteczki); na telefonie zwijane podsumowanie u góry | najbardziej charakterystyczny (bilecik jako element marki), suma zawsze na widoku na desktopie | na telefonie to w praktyce wariant A bez paska; najdłuższy formularz |

**Rekomendacja agenta:** hybryda **B na telefonie + bilecik z C na komputerze** (kroki po lewej, bilecik z podsumowaniem po prawej). Telefon to główny kanał („na ostatnią chwilę”), a kroki są już sprawdzone w K1; bilecik daje stronie charakter tam, gdzie jest miejsce.

Zrzuty: `shots/` (`*-m.png` telefon 390 px, `*-d.png` komputer 1440 px, `b-*-k2..k4` kolejne kroki B). Sprawdzone: brak poziomego przewijania we wszystkich; poprawione: łamanie „Strefa 1” i tekst potwierdzenia.
Następny krok po wyborze: runda 2 = 3 bliskie warianty wybranego kierunku (gęstość, kolejność dostawy i bukietu, wygląd okien dostawy) + oś ruchu; potem bramka 2.

Podgląd lokalny: `python3 -m http.server 4420 --bind 127.0.0.1` w `projects/kwiaciarnia`, adres `http://127.0.0.1:4420/zamowienia/docs/variants/a/index.html` (b/, c/).
