# Warianty (etap 3, bramka 1): Dobrana K1

Wygenerowane w Stitchu 2026-10-29. Projekt: `projects/7628097229055369980` ("Dobrana (K1) kwiaciarnia", konto autora), system designu `assets/15186710747946524852`. Stitch zwraca ekrany z dużym opóźnieniem (po kilku minutach), mimo komunikatu o przekroczeniu czasu przez narzędzie.

| Wariant | Ekran Stitcha (ID) | Wysokość | Co oglądałem |
|---|---|---|---|
| **V1 „Rozmowa”** | `83470c35aaeb40b9af6fc10938463cd3` | 15972 | kod HTML w całości; wyglądu nie oglądałem (miniatura na kanwie za mała) |
| **V2 „Quiz od razu”** | `c66ad3ba293b4e248475409d1caa1e0d` | 10668 | kod HTML, hero desktop (powiększenie) i **mobile 390×884** (w przeglądarce) |
| **V3 „Magazyn”** | `6f8b254a66e24819af1c1bb646ce452a` | 17200 | kod HTML, hero desktop w bardzo małym powiększeniu; mobile nie oglądałem |
| (4.) „Dobrana — Landing Page” | `4c019a3a56e84d6485afad40a5af5a9a` | 12642 | z krótkiego promptu; nie oceniałem |

HTML pobiera się narzędziem `download_file` (nazwa pliku w `list_screens`); zrzuty PNG przekraczają limit 16 MB.

## Układ i ocena (wg kryteriów, nie gustu)
| | V1 Rozmowa | V2 Quiz od razu | V3 Magazyn |
|---|---|---|---|
| Hero | tekst po lewej (7 kol.), wysokie zdjęcie po prawej (5 kol.) | pełnoekranowe jasne zdjęcie, kafel z nagłówkiem i **pierwszym pytaniem kreatora** na dole po lewej | gigantyczny nagłówek (do ok. 98 px) 8 kol., małe zdjęcie w ramce po prawej |
| Kreator | sekcja na butelkowej zieleni, 4 opcje + **żywy podgląd bukietu** po prawej | w hero, siatka 2×2, bez podglądu | karta lekko obrócona na papierowym tle, zdjęcie obok |
| Bukiety | pasek 1 duży + 2 mniejsze (zgodnie z zakazem 3 równych kart) | poziomy pas 4 zdjęć o różnych szerokościach, przycisk „Wybierz bukiet” | kolaż 3 zdjęć o różnych rozmiarach, dużo pustego miejsca |
| Okazje | 5 wysokich pasków zdjęć | 5 wierszy tekstu z miniaturą | lista w jednej kolumnie, zdjęcia tylko przy 2 pozycjach |
| Podobieństwo do układu referencji „Pąk” | **wysokie** (tekst lewo, zdjęcie prawo) | **niskie** | **średnie** (tekst lewo, zdjęcie prawo, ale dominuje typografia) |
| Kreator na pierwszym ekranie mobile | nie | **tak** (zweryfikowane: pytanie i 4 odpowiedzi mieszczą się w 390×884) | nie |

## Naruszenia naszych reguł do naprawy przy portowaniu (wszystkie warianty, chyba że zaznaczono)
- **Zmyślone fakty i liczby:** „dostawa w 3 godziny”, „gwarancja 7 dni świeżości”, „85% roślin z promienia 60 km”, „ocena 5,0 na podstawie 280+ dostaw”, „96% dopasowania” (V1), konkretne adresy, telefony, daty opinii, „giełda w Broniszach”. Usunąć lub oznaczyć jako przykładowe.
- **Zakres:** „Koszyk (0)” w nagłówku i „Abonament dla domu” w stopce (V2) sugerują e-commerce; do usunięcia.
- **Dostępność/CSS:** V1 ma `backdrop-blur` w nagłówku (zakaz glassmorphism); V3 używa półprzezroczystej bieli (`bg-white/40`).
- **Technika:** Tailwind i Material Symbols z CDN, Google Fonts z sieci, zdjęcia z `lh3.googleusercontent.com`, opisy generacji w `data-alt`; wszystko do zastąpienia naszymi zasobami (fonty lokalne, zdjęcia z Pexels, własne `alt`).
- **Zdjęcia ze Stitcha** są wygenerowane; zastępujemy je zdjęciami z `assets/photos/` (licencja Pexels, `docs/CREDITS.md`).
- Paleta, fonty (Newsreader, Hanken Grotesk), promienie 2 i 4 px i brak pigułek: **zgodne we wszystkich trzech**.

## Rekomendacja agenta: V2 „Quiz od razu” jako baza
- Kreator (rdzeń produktu) jest widoczny od pierwszego ekranu na telefonie, bez przewijania.
- Układ hero jest najmniej podobny do referencji.
- Do przeniesienia z V1: sekcja kreatora na zieleni z **żywym podglądem** (V2 go nie ma) i pasek bukietów z nierównymi rozmiarami.
- Do poprawy w V2: nagłówek jest mały (34 px) wewnątrz kafla; zwiększyć skalę, żeby typografia mocniej niosła stronę; usunąć „Koszyk”; podpisy pod cenami jako zwykły tekst.
- Dla porównania: V1 jest najpełniejszy treściowo (kreator z podglądem), V3 ma najsilniejszą typografię, ale jego nagłówek 98 px na wąskim ekranie wymaga osobnego projektu.

## Wybór autora (2026-10-29): hybryda z elementów V1, V2 i V3
Autor wskazał zrzutami elementy z różnych wariantów (numeracja obrazów z rozmowy):

| Obraz | Wariant | Element | Użycie w hybrydzie |
|---|---|---|---|
| #4 | V1 Rozmowa | hero: tekst lewo, wysokie zdjęcie prawo | baza hero |
| #11 | V3 Magazyn | hero: ogromny nagłówek (autor napisał „V2”, ale obraz jest podpisany „Magazyn”) | skala typografii w hero |
| #5 | V1 | bukiety: 1 duży + 2 mniejsze, etykieta „Wybór florystki” | „Popularne bukiety” |
| #6 | V1 | kreator na zieleni z żywym podglądem rekomendacji | sekcja kreatora |
| #12 | V3 | karta kreatora lekko obrócona na papierowym tle | karta pytań w sekcji kreatora |
| #7 | V1 | 5 wysokich pasków okazji | okazje na desktopie |
| #9 | V2 | okazje jako wiersze z miniaturą | okazje na mobile |
| #10 | V2 | „Kwiaty bez sztuczności, plastiku i szablonów” | „Dlaczego my” |
| #15 | V3 | „Z pracowni do Twoich rąk”, 4 kroki + zdjęcie rąk florystki | „Jak to działa” |
| #16 | V3 | końcowe CTA na zieleni | końcowe CTA |
| #8, #13, #14 | V2, V3, V3 | poziomy pas bukietów, kolaż, lista okazji | nie wchodzą (powielają inne sekcje); pas #8 może posłużyć za pełną kolekcję po „Zobacz bukiety” |

Hybryda zlecona w Stitchu jako osobny ekran (prompt w historii projektu); z treści usunięto zmyślone liczby i gwarancje.
