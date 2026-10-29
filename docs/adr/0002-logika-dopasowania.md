# 0002. Dopasowanie bukietu: punktacja z wagami w czystym module TypeScript

- Status: accepted (wybór autora 2026-10-29; zatwierdzone na bramce 2, 2026-10-29)
- Data: 2026-10-29

## Kontekst
Sercem produktu jest to, że klient odpowiada na 4 pytania (dla kogo, okazja, nastrój, budżet) i dostaje trafiony bukiet, z podglądem już po pierwszej odpowiedzi i możliwością pominięcia pytania o okazję, gdy klient wybrał ją wcześniej z listy. Brak backendu (BRIEF.md). Prototyp w makiecie liczy punkty na 8 przykładowych bukietach.

## Decyzja
Deterministyczna punktacja w **czystej funkcji TypeScript** (bez DOM i bez losowości), dane bukietów w `src/data/bouquets.json`.
- Schemat bukietu: `id`, `name`, `price`, `image`, `alt`, `description`, `who[]`, `occasions[]`, `moods[]`.
- Wagi startowe (prototyp): okazja +3, nastrój +2, osoba +2, budżet +3 (ten sam przedział) / +1 (sąsiedni) / 0.
- Odpowiedzi częściowe są dozwolone (podgląd na żywo); remis rozstrzyga stała kolejność (np. bliskość ceny do budżetu, potem `id`).
- Wynik zawiera listę dopasowanych tagów (podstawa komunikatu „dlaczego ten bukiet”).

## Konsekwencje
- Wynik da się wyjaśnić i przetestować: Vitest sprawdza, że (1) każdy bukiet jest osiągalny przy jakiejś kombinacji odpowiedzi, (2) nigdy nie ma pustego wyniku, (3) wynik jest deterministyczny, (4) pominięcie pytania działa.
- Wagi i tagi to wiedza biznesowa: zmiana wymaga decyzji autora, nie jest „szczegółem kodu”.
- Przy większej liczbie bukietów i pytań wagi trzeba będzie stroić; w K4 reguły mogą stać się konfiguracją florysty.

## Rozważane alternatywy
1. Drzewo decyzyjne z ręcznymi regułami: pełna kontrola, ale liczba reguł rośnie przy 4 pytaniach i 8+ bukietach.
2. Model AI (LLM): elastyczny, lecz nietestowalny deterministycznie, kosztowny, z wysyłką odpowiedzi do zewnętrznego serwisu i sprzeczny z założeniem „bez backendu”.

## Autorstwo
- Pisze autor osobiście: **wagi, tagi bukietów i zasady remisu** (logika flagowa produktu); autor zatwierdza je po przeglądzie wyników na przykładach.
- AI może wygenerować: kod funkcji według tych zasad, testy własności, dane przykładowe, widok kreatora, dokumentację.

## Własnymi słowami (do uzupełnienia przez autora; przygotowanie do rozmowy)
-

## Zatwierdzenie wag i tagów (bramka 3, 2026-10-29)
Autor zatwierdził wagi (okazja 3, osoba 2, nastrój 2, budżet 3 lub 1) i tagi 8 bukietów w `src/data/bouquets.json`.
