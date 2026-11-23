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

## Runda 2 (2026-11-23): bliskie warianty wybranej hybrydy
Decyzja autora po rundzie 1: „hybryda, czyli B na telefonie i bilecik z C na komputerze”. Wszystkie trzy warianty: kroki na telefonie (pasek podsumowania u góry), na komputerze kroki po lewej i bilecik po prawej (treść bileciku aktualizuje się na żywo z pola tekstowego). Ostatni krok: pasek przycisków nieprzyklejony, żeby nie zasłaniał płatności.

| Wariant | Różnica | Plusy | Minusy |
|---|---|---|---|
| **R2-1 standard** (`r2-1/`) | bukiet i bilecik → dostawa → płatność | naturalna kontynuacja K1 (bukiet już wybrany) | dopiero w kroku 2 widać, czy zdążymy dziś |
| **R2-2 dostawa najpierw** (`r2-2/`) | dostawa (z „zamów do 14:00” na górze) → bukiet i bilecik → płatność | osoba „na ostatnią chwilę” od razu wie, czy dostawa dziś jest możliwa i czy okno jest wolne, zanim pisze bilecik | bukiet z K1 trafia do koszyka „w tle”, potwierdzenie dopiero w kroku 2 |
| **R2-3 dwa kroki, gęściej** (`r2-3/`) | bukiet i bilecik → dostawa i płatność razem; okna w poziomym pasku; mniejsze odstępy | najmniej kliknięć | drugi krok długi na telefonie (problem wariantu A wraca), poziomy pasek okien chowa część godzin |

**Rekomendacja agenta: R2-2 „dostawa najpierw”.** Główny klient zamawia na ostatnią chwilę; najpierw trzeba odpowiedzieć na pytanie „czy zdążycie dziś?”, a dopiero potem prosić o bilecik.
Zrzuty: `shots/r2-*-m-k*.png` (telefon, każdy krok), `shots/r2-*-d-k2.png` (komputer z bilecikiem). Brak poziomego przewijania we wszystkich.
Następnie: oś ruchu (przejście między krokami: brak / przesunięcie / zanikanie, porównanie GIF), potem bramka 2 (makieta + ADR).

## Wybór po rundzie 2 (2026-11-23)
Autor wybrał **R2-2 „dostawa najpierw”** i zatwierdził propozycję pól: krok 1 dostawa (kod, strefa, dzień, okno), krok 2 **odbiorca i bilecik** (imię i telefon odbiorcy, ulica, mieszkanie, kod i miasto z kroku 1 tylko do odczytu z linkiem „Zmień kod”, uwagi dla kuriera, „niespodzianka”, treść bileciku), krok 3 **Twoje dane i płatność** (imię i nazwisko, e-mail na link do statusu, telefon, podsumowanie, zgoda na regulamin i informacja o danych, „Zapłać testowo”; e-mail przekazany do Stripe). Na komputerze bilecik pokazuje „Dla: <imię odbiorcy>”, treść i adres na żywo.
Zrzuty: `shots/r2-2-m-k1..k3.png`, `shots/r2-2-d-k2.png`, `shots/r2-2-d-k3.png`.

## Ruch: przejście między krokami (2026-11-23)
Autor zaakceptował makietę R2-2 z adresem i kontaktem („podoba mi się. krok kolejny.”). Trzy tryby w tej samej makiecie, parametr w adresie: `r2-2/index.html?ruch=brak`, `?ruch=przesuniecie`, `?ruch=zanikanie`. Krzywa z K1 (`cubic-bezier(.16,1,.3,1)`), pasek postępu wydłuża się płynnie; przy systemowym „ogranicz ruch” animacje są wyłączone. Nagrania (telefon 390 px, krok 1 → 2 → 3 → 2): `motion/ruch-brak.gif`, `motion/ruch-przesuniecie.gif`, `motion/ruch-zanikanie.gif`, wszystkie obok siebie: `motion/ruch-porownanie.gif`.

| Tryb | Opis | Plusy | Minusy |
|---|---|---|---|
| brak | krok podmienia się od razu | najszybciej, zero ryzyka | „skacze”, mniej czytelne, że przeszliśmy dalej |
| przesunięcie | karta wjeżdża z prawej przy „Dalej”, z lewej przy „Wstecz” (0,42 s) | kierunek pomaga zrozumieć „przód / tył” | najbardziej widoczny ruch na formularzu, przy szybkim klikaniu męczy |
| zanikanie | karta pojawia się z lekkim uniesieniem o 10 px (0,32 s) | spokojnie, krótko, pasuje do łagodnej podmiany zdjęcia w K1 | nie pokazuje kierunku |

**Rekomendacja agenta: zanikanie.** Formularz zamówienia ma być spokojny i szybki; kierunek pokazują już numer kroku i pasek postępu.

**Decyzja autora (2026-11-23):** „zrób rekomendację”, czyli **zanikanie** (0,32 s, krzywa K1, wyłączone przy „ogranicz ruch”); ustawione jako domyślne w `r2-2/` (pozostałe tryby nadal pod `?ruch=`). Uwaga z testu autora: w Brave różnica między trybami była ledwo zauważalna, więc ruch jest dodatkiem, nie elementem, na którym coś się opiera.
