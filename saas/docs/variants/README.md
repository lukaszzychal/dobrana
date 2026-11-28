# Makiety K4 (Dobrana Studio), runda 1

Trzy układy panelu pracowni + wspólny widżet na przykładowej stronie florysty. Generator: `python3 gen_k4.py`. Zrzuty: `shots/<wariant>-390.png` (telefon) i `-1440.png` (komputer).

| Wariant | Pomysł | Mocne strony | Słabe strony |
|---|---|---|---|
| A | Lista i szczegóły: menu sekcji, lista bukietów, edycja z boku | znany układ panelu, szybka praca na wielu bukietach | podgląd widżetu tylko w osobnej sekcji |
| B | Warsztat z podglądem: edycja i wagi po lewej, widżet „na żywo” po prawej (na telefonie pasek „Podgląd”) | od razu widać efekt każdej zmiany, najlepiej pokazuje sens produktu | więcej elementów na ekranie |
| C | Kroki uruchomienia: lista 4 kroków (bukiety, dopasowanie, widżet, plan) | najprostszy start dla nowej pracowni, prowadzi za rękę | po uruchomieniu i tak potrzebny zwykły panel |

Wspólne: przycisk „Wgraj własne zdjęcie” wyłączony z informacją o demo, informacja o logowaniu w produkcji, plan darmowy + 14 dni Pro.

## Wybór autora (2026-11-28)
**B + C**: pierwsze wejście do pracowni pokazuje kroki uruchomienia (C), potem praca w warsztacie z podglądem widżetu (B). W warsztacie w nagłówku zostaje licznik kroków („2 z 4 gotowe”), dopóki pracownia nie jest uruchomiona.
