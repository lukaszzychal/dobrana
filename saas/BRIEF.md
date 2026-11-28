# Brief: Dobrana Studio, kreator jako produkt (K4)

> Etap 4 ścieżki K. Marka, paleta i fonty jak w K1–K3 (`../DESIGN.md`). Stack: Cloudflare Workers + Hono + D1, Stripe w trybie testowym (decyzja autora 2026-11-28, wariant A). Bramka 1 zaliczona 2026-11-28: autor przyjął wszystkie rekomendacje.

## Cel
Pokazać, że kreator bukietu z K1 może być **produktem dla wielu kwiaciarni**: florysta zakłada pracownię, wpisuje swoje bukiety i zasady dopasowania, dostaje kod widżetu na własną stronę i płaci abonament. Dla portfolio: wielodostępność (multi-tenant), rozliczenia subskrypcyjne, osadzany widżet, bezpieczeństwo danych między klientami.

## Odbiorcy
- **Florysta / właściciel kwiaciarni** (klient SaaS): chce więcej zamówień z własnej strony bez budowania sklepu. Pracuje na telefonie i laptopie.
- **Klient kwiaciarni** (użytkownik widżetu): to samo doświadczenie co w K1, ale na stronie florysty.
- **Rekruter / klient portfolio**: w 3 minuty zakłada pracownię demo, zmienia bukiet, widzi zmianę w widżecie, przechodzi płatność testową.

## Zakres MVP
1. **Pracownia demo jednym kliknięciem** (bez rejestracji): przycisk „Załóż pracownię demo” tworzy pracownię i losowy klucz dostępu (128 bitów). Przeglądarka zapamiętuje go sama; dodatkowo panel pokazuje link z kluczem („zapisz, żeby wrócić z innego urządzenia”). Kto nie ma linku, nie wejdzie i nie zgadnie go. Dane znikają po 7 dniach. W panelu i na stronie startowej krótka informacja: „W prawdziwym produkcie zamiast tego byłoby logowanie (link e-mail albo passkey). W demo chodzi o to, żeby nie trzeba było niczego wypełniać.” Na start 8 bukietów z K1.
2. **Bukiety**: dodaj, edytuj, ukryj; nazwa, cena, opis, zdjęcie z galerii Pexels, tagi (dla kogo, okazja, nastrój), automatycznie budżet z ceny. Przycisk „Wgraj własne zdjęcie” jest widoczny, ale wyłączony, z informacją, że w demo wgrywanie jest zablokowane (w produkcji: upload do R2 z limitem rozmiaru i typu).
3. **Zasady dopasowania**: wagi czterech pytań (suwaki) z podglądem na żywo, jak zmienia się ranking dla przykładowych odpowiedzi. Silnik z K1 bez zmian (czysta funkcja, testy).
4. **Widżet**: jedna linijka do wklejenia (`<script>` z identyfikatorem pracowni); kreator renderuje się w izolacji od stylów strony florysty; wynik prowadzi do zamówienia florysty (link, WhatsApp albo e-mail, do wyboru w ustawieniach).
5. **Strona testowa widżetu**: przykładowa „strona florysty”, na której widżet działa od razu.
6. **Abonament (Stripe Billing, test)**: plan darmowy (do 8 bukietów, znak „Dobrana”) i Pro (np. 49 zł/mies., bez limitu, własny kolor akcentu, statystyki), 14 dni próbnych, portal klienta Stripe do zmiany planu i anulowania. Webhooki aktualizują plan pracowni.
7. **Statystyki**: ile osób zaczęło i skończyło quiz, które bukiety wygrywają (bez danych osobowych, bez cookies).

## Poza zakresem (MVP)
Prawdziwe konta i logowanie (opis docelowy: e-mail z linkiem lub passkey), zespoły i role, własna domena widżetu, faktury VAT, upload zdjęć (patrz pytanie 3), edycja treści pytań, integracja z K2 (zamówienia z dostawą).

## Metryki sukcesu
- Lighthouse ≥ 95 (mobile) dla panelu i strony testowej; widżet ≤ 30 kB gzip, bez wpływu na CLS strony florysty.
- WCAG 2.2 AA w panelu i w widżecie (klawiatura, fokus, czytnik).
- Izolacja danych: test, że pracownia A nie odczyta ani nie zmieni danych pracowni B (każde zapytanie z identyfikatorem pracowni).
- Webhook Stripe idempotentny; plan pracowni zgodny ze stanem subskrypcji.
- Ścieżka demo dla rekrutera ≤ 3 minuty.

## Zasady przekrojowe
Mobile-first, `noindex`, Stripe tylko w trybie testowym, brak sekretów w repo, limity zapytań na zapisach, kod i commity po angielsku, dokumentacja robocza po polsku.

## Decyzje (bramka 1, przyjęte rekomendacje 2026-11-28)
1. **Dostęp do pracowni demo.** A) tajny link bez rejestracji, dane 7 dni (**rekomendacja**: zero tarcia, bez wysyłki e-maili); B) logowanie linkiem e-mail (wymaga wysyłki poczty i ochrony przed nadużyciami); C) passkey (nowocześnie, ale część osób utknie na pierwszym kroku).
2. **Technika widżetu.** A) `<script>` + Shadow DOM (**rekomendacja**: dopasowuje wysokość, dostępny, lekki); B) `<iframe>` (najsilniejsza izolacja, ale problemy z wysokością, fokusem i SEO); C) gotowy komponent dla React/Vue (wąski zasięg).
3. **Zdjęcia bukietów.** A) wybór z galerii zdjęć Pexels przygotowanej w projekcie (**rekomendacja** dla publicznego demo: brak moderacji i nadużyć); B) upload do R2 z limitem rozmiaru i typu (prawdziwszy produkt, ale publiczny upload w demo to ryzyko); C) link do zdjęcia z zewnątrz (łatwe, ale łamie CSP i bywa zepsute).
4. **Ceny planów.** A) Free + Pro 49 zł/mies. z 14 dniami próbnymi (**rekomendacja**); B) jeden plan 29 zł/mies.; C) Free, Pro 49 zł, Studio 99 zł (więcej scenariuszy, więcej pracy).
5. **Adres.** A) `dobrana-studio.lukaszzychal.dev` (**rekomendacja**: czytelnie „produkt dla pracowni”); B) `dobrana-app.lukaszzychal.dev`; C) `dobrana-pro.lukaszzychal.dev`.

## Ryzyka i pytania otwarte
- Nadużycia w publicznym demo (spam pracowni): limity tworzenia na IP, automatyczne usuwanie po 7 dniach.
- Widżet na cudzych stronach: CSP strony florysty może blokować skrypt; dokumentujemy wymagane wpisy.
- Wspólne elementy z A5 (Lumi Cloud): wzorce wielodostępności i rozliczeń opisujemy w ADR, żeby dało się je porównać z wersją Laravel.
- Czas: 2–3 tygodnie w plastrach (pracownia i bukiety → zasady i podgląd → widżet → abonament → statystyki → audyty).

## Makiety
Wybór autora 2026-11-28: **B + C** (kroki uruchomienia na start, potem warsztat z podglądem). Szczegóły: `docs/variants/README.md`, decyzje techniczne: `docs/adr/0001-multi-tenant-studio-on-workers.md`.
