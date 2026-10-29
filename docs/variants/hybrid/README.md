# Hybryda (makieta lokalna), 2026-10-29

Złożona z elementów wskazanych przez autora (mapa w `../README.md`), z naszymi zdjęciami z Pexels i bez zmyślonych liczb. To makieta projektowa (jeden plik `index.html`), nie kod produkcyjny.

**Podgląd:** otwórz `index.html` w przeglądarce (fonty Newsreader i Hanken Grotesk ładują się z Google Fonts tylko w makiecie; w produkcji lokalnie).

## Co jest w środku (kolejność)
Nagłówek (stały, bez rozmycia) → hero (nagłówek do 98 px, wysokie zdjęcie wychodzące poza margines) → bukiety (1 duży + 2 mniejsze, z V1) → „Nie wiesz, jakie kwiaty wybrać?” → **kreator** na zieleni: papierowa karta lekko obrócona (V3) + **działający żywy podgląd** (V1): zmiana odpowiedzi zmienia zdjęcie, nazwę, cenę i podpowiedź na bilecik → okazje (5 wysokich pasków na desktopie, wiersze z miniaturą na mobile) → „Kwiaty bez sztuczności…” (V2) → „Z pracowni do Twoich rąk” (V3) → opinie (oznaczone jako przykładowe) → końcowe CTA na zieleni → stopka.

## Zmierzone (puppeteer + Chrome)
- Brak przewijania poziomego przy 1440 i 390 px.
- Kontrast tekstu: najniższy 5,8:1 (stopka i podpisy), przyciski 5,9:1, tekst na zieleni 10,8:1.
- Pola dotykowe (linki, przyciski, opcje kreatora) ≥ 44 px; wszystkie zdjęcia mają `alt`; kreator obsługiwany klawiaturą (radio), podgląd w `aria-live`, zamiana zdjęcia bez animacji przy `prefers-reduced-motion`.

## Czego nie sprawdzono
Lighthouse, zachowanie na prawdziwym telefonie, tablet 820 px, drukowanie. Treści (nazwy bukietów, ceny, opinie, godziny) są przykładowe i do wyboru przez autora (3 opcje) przed bramką 3.

## Różnice względem ekranu ze Stitcha „Dobrana — Hybrydowa Strona Główna” (`237459aee79c4839b3696aed26129546`)
Ekran Stitcha też istnieje (zlecony tym samym zestawem elementów). Jest ocenianiem wzrokowym przez autora w Stitchu; ta makieta jest pewniejsza technicznie (nasze zdjęcia, własny kod, pomiary), ale nie była porównywana z nim szczegółowo.
