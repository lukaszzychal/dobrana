# K3: makiety panelu florysty, runda 1 (2026-11-24)

Trzy kierunki panelu florysty w trybie pokazowym (decyzja autora: zamówienia przykładowe przesuwają się same, odwiedzający przesuwa tylko swoje zamówienie testowe z K2) oraz strona statusu klienta z aktualizacją na żywo. Styl K1/K2 (tokeny i fonty z `projects/kwiaciarnia`). Te same dane przykładowe we wszystkich wariantach; czerwona ramka = „Twoje zamówienie” (jedyne z przyciskiem); dymek na dole = moment „nowe zamówienie” przyszło na żywo.

| Wariant | Pomysł | Plusy | Minusy |
|---|---|---|---|
| **A: kolejka po oknach** (`a/`) | lista dnia pogrupowana po oknach dostawy; bieżące okno („Teraz · wyjazd 12:00”) na górze, minione na dole; tablet: dwie kolumny | odpowiada temu, jak naprawdę pracuje kwiaciarnia (wyjazdy kuriera o pełnych godzinach), wprost korzysta z okien z K2 | dużo przewijania przy wielu zamówieniach; własne zamówienie odwiedzającego może być niżej |
| **B: tablica statusów** (`b/`) | kolumny Do ułożenia / Układane / W drodze / Dostarczone; telefon: zakładki z licznikami | od razu widać, ile jest na każdym etapie; znany wzorzec | najbardziej „szablonowy” (kanban jak w każdym SaaS), czas dostawy schodzi na drugi plan; na telefonie widać jeden etap naraz |
| **C: jedno zamówienie naraz** (`c/`) | duża karta w stylu bileciku z bukietem, treścią bileciku i jednym dużym przyciskiem; pod nią lista „Następne” | najlepszy dla rąk zajętych kwiatami i dla demo: odwiedzający od razu widzi swoje zamówienie i przycisk; charakter marki (bilecik) | słaby przegląd dnia; florysta z wieloma zamówieniami potrzebuje widoku listy |
| **Status klienta** (`status/`) | strona statusu K2 z „Na żywo”, komunikatem „Przed chwilą…” i linkiem do panelu | wspólna dla wariantów | — |

**Rekomendacja agenta: A z elementem z C.** Kolejka po oknach dostawy (A) to prawdziwa logika pracy kwiaciarni i bezpośrednia kontynuacja okien z K2; na górę dokładamy przypiętą kartę „Twoje zamówienie” w stylu bileciku z C (tylko w trybie pokazowym), żeby odwiedzający w pierwszych sekundach widział, co może kliknąć. B odpada jako najbardziej szablonowy.

Zrzuty: `shots/<wariant>-m.png` (telefon 390 px), `-m-full.png` (cała strona), `-t.png` (tablet poziomo 1180 px). Brak poziomego przewijania we wszystkich, fonty załadowane.
Podgląd lokalny: `python3 -m http.server 4421 --bind 127.0.0.1` w `projects/kwiaciarnia`, adres `http://127.0.0.1:4421/zamowienia/docs/variants-k3/a/index.html` (b/, c/, status/). Generator: `python3 docs/variants-k3/gen_k3.py`.
Następnie: runda 2 (bliskie warianty wybranego kierunku + ruch: pojawienie się nowego zamówienia i zmiana statusu), potem bramka 2.
