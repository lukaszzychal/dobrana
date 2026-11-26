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

## Runda 2 (2026-11-25): bliskie warianty hybrydy A+C
Decyzja autora po rundzie 1: „hybryda A+C”. Wszystkie trzy: kolejka po oknach dostawy (A) z kompaktowymi kartami przykładowymi (bukiet, bilecik, odbiorca, numer) i karta-bilecik „Twoje zamówienie” z C (jedyna z przyciskiem i paskiem etapów). Różnią się tym, gdzie jest karta i przycisk.

| Wariant | Gdzie „Twoje zamówienie” | Plusy | Minusy |
|---|---|---|---|
| **R2-1 przypięta karta** (`r2-1/`) | na górze strony; na tablecie przyklejona po lewej, kolejka po prawej; w kolejce odnośnik „↑” | odwiedzający od razu widzi swoje zamówienie i przycisk | na telefonie karta zajmuje cały pierwszy ekran, kolejki (sedno panelu) nie widać |
| **R2-2 karta w swoim oknie** (`r2-2/`) | rozwinięta w swoim oknie (14–16) między innymi zamówieniami; u góry skrót „Twoje zamówienie ↓” | najbardziej prawdziwe (widać, że to zamówienie jest jednym z kolejki); świetny układ tabletu (dwie kolumny okien) | na telefonie przycisk dopiero po przewinięciu lub dotknięciu skrótu |
| **R2-3 pasek na dole** (`r2-3/`, `r2-3/arkusz.html`) | przyklejony dolny pasek „Twoje · 14–16 · Słoneczna” + przycisk akcji; dotknięcie nazwy otwiera kartę-bilecik jako arkusz | kolejka na pierwszym ekranie, akcja zawsze pod kciukiem (ręce zajęte kwiatami); na tablecie pasek jako pływająca karta | treść bileciku dopiero w arkuszu; pasek zasłania dół listy (dodany zapas na dole) |

**Rekomendacja agenta: R2-3 „pasek na dole”.** Panel pokazuje to, czym jest (kolejka dnia), a odwiedzający i tak ma swoją akcję w zasięgu kciuka od pierwszej sekundy; szczegóły i bilecik w arkuszu po dotknięciu.
Zrzuty: `shots/r2-*-m.png`, `-m-full.png`, `-t.png`, arkusz: `shots/r2-3-arkusz-*.png`. Brak poziomego przewijania. Generator: `python3 docs/variants-k3/gen_k3_r2.py`.
Następnie: oś ruchu (nowe zamówienie wjeżdża do okna, zmiana statusu, arkusz), potem bramka 2.

**Decyzja autora (2026-11-25): R2-3 „pasek na dole”.** Autor pyta też o drugi widok „tablica statusów” (kanban, wariant B z rundy 1) do przełączania; propozycja agenta w STATUS.md.
**Dwa widoki (decyzja autora 2026-11-25):** przełącznik „Kolejka / Tablica” nad listą (`r2-3/index.html`, `r2-3/tablica.html`); te same karty, ten sam dolny pasek i arkusz. Tablica: na tablecie 4 kolumny statusów, na telefonie sekcje jedna pod drugą. Zrzuty `shots/r2-3-tablica-*.png`.

**Klikalny prototyp R2-3 (2026-11-26, po uwagach autora: przyciski nic nie robiły, arkusza nie dało się zamknąć, etykieta „Tylko to możesz przesuwać” niejasna).** `r2-3/index.html` i `r2-3/tablica.html` z `proto.js`: przycisk w pasku i w arkuszu przesuwa Twoje zamówienie (Opłacone → Układane → W drodze → Dostarczone), pasek, odnośnik w kolejce i kolumna w tablicy zmieniają się razem; arkusz otwiera nazwa w pasku lub odnośnik w kolejce, zamyka × / tło / Esc; stan wspólny dla obu widoków (sessionStorage), „Zacznij od nowa” w arkuszu. Etykieta zmieniona na „Twoje zamówienie testowe”, wyjaśnienie pod paskiem etapów. Test automatyczny: wszystkie kliknięcia, 0 błędów JS. Generator: `python3 docs/variants-k3/gen_k3_proto.py`.

## Oś ruchu (2026-11-26)
Trzy warianty ruchu w klikalnym prototypie R2-3 (przełącznik „Makieta, ruch” nad listą, tylko w makiecie; przycisk „Symuluj nowe zamówienie”). Te same trzy momenty: nowe zamówienie przychodzi na żywo (dymek u góry + karta w swoim oknie / w kolumnie „Do ułożenia”), florysta zmienia status, otwiera arkusz. Wszystkie wyłączają się przy `prefers-reduced-motion`.

| Wariant | Nowe zamówienie | Zmiana statusu | Arkusz | Plusy | Minusy |
|---|---|---|---|---|---|
| **1 Spokojny** | zanikanie + krótka czerwona obwódka | karta pojawia się w nowym miejscu z zanikaniem | zanikanie | najspokojniejszy, najtańszy | w Tablicy karta „teleportuje się”: nie widać, dokąd poszła |
| **2 Fizyczny** | wjazd z rozsunięciem listy | karta przejeżdża do następnej kolumny (FLIP), pasek lekko drga | wysuwa się z dołu | ruch tłumaczy, co się stało (skąd i dokąd); znany wzorzec z telefonów | najwięcej kodu (FLIP), trzeba pilnować płynności |
| **3 Bilecik** | spada jak karteczka (lekki obrót) | pieczątka z nazwą etapu | rozkłada się od góry | najbardziej „marka Dobrany” | pieczątka to efekt dla efektu (ryzyko w `/slop-audit`), zasłania na chwilę treść |

**Rekomendacja agenta: 2 Fizyczny.** Ruch ma tu funkcję: pokazuje, że zamówienie przeszło do kolejnego etapu i gdzie teraz jest, a arkusz z dołu jest naturalny na telefonie. Z wariantu 3 można ewentualnie wziąć tylko „spadającą karteczkę” dla nowego zamówienia (jeden znak marki), bez pieczątki.

Nagrania: `motion/ruch-<wariant>-kolejka.gif` (telefon), `motion/ruch-<wariant>-tablica.gif` (tablet), `motion/ruch-porownanie-kolejka.gif` (trzy obok siebie). Podgląd na żywo: `r2-3/index.html?ruch=fizyczny` (spokojny, bilecik).

**Poprawki po uwagach autora (2026-11-26):** panel porównania ruchu jest teraz wyraźny (zielona ramka nad listą z dużymi przyciskami 1/2/3 i instrukcją: symuluj, kliknij przycisk w pasku, kliknij nazwę bukietu). Arkusz na komputerze to panel z prawej (pełna wysokość), na telefonie arkusz z dołu; otwieranie animowane z JS, bez mignięcia (wcześniej centrowanie przez `transform` gryzło się z animacją i ekran „skakał”). GIF-y nagrane ponownie.

**Wariant 4 „Połączenie” (2026-11-26, po pytaniu autora: pieczątka z 3 czy ruch z 2?).** Autor wybrał „2 + karteczka z 3” i wahał się przy pieczątce. Kryteria: w Tablicy karta przejeżdża między kolumnami (sam ruch tłumaczy zmianę), w Kolejce karta zostaje w oknie, więc ruch z 2 to tylko drgnięcie; zmiana statusu zdarza się dziesiątki razy dziennie, więc duża, prawie sekundowa pieczątka zasłaniająca tekst męczy. Połączenie: nowe zamówienie = karteczka (3), Tablica = przejazd karty (2), Kolejka = mała, krótka (0,75 s) pieczątka na krawędzi karty, bez zasłaniania tekstu, arkusz jak w 2. Nagrania: `motion/ruch-polaczenie-*.gif`, podgląd `r2-3/index.html?ruch=polaczenie`.
