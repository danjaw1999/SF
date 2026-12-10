# Konwencje frontendu

To skrócona wersja zasad, według których pracuje nasz zespół. Dotyczą nowego i zmienianego
kodu. Istniejącego kodu nie przepisuj tylko po to, żeby spełniał te zasady.

## Ogólne

- Zmieniaj to, czego dotyczy zadanie. Inne problemy opisz, zamiast naprawiać je przy okazji.
- Nazwy w kodzie (zmienne, klasy CSS, komponenty, komentarze) piszemy po angielsku. Teksty
  w interfejsie są po polsku.
- Wcięcia: 4 spacje w JS, 2 spacje w szablonach Vue i SCSS w plikach `.vue` (jak w istniejących
  plikach).
- Komentarz dodaj tylko tam, gdzie kod nie mówi sam za siebie.
- Nie zostawiaj `console.log` ani kodu diagnostycznego.

## Bezpieczeństwo

- Dane z API i od użytkownika traktuj jako niezaufane.
- W Vue wyświetlaj dane przez `{{ }}` i `:attr`. Nie używaj `v-html` z danymi z API.
- W v1 nie wstawiaj danych do HTML-a bez escapowania. Bezpieczne są `.text()` i `.val()`.

## Vue i JS (v2 i kod wspólny)

- Nowy kod v2 pisz bez jQuery: Vue, `ref`, `fetch`, `addEventListener`.
- Markup i klasy CSS definiuj w szablonie komponentu. Nie buduj HTML-a w JS (`innerHTML`,
  sklejane stringi, `classList.add`).
- **Stan komponentu przekazuj atrybutem, który ma wartość w każdym stanie**, także domyślnym.
  Zbiór wartości to zamknięta lista, np. `data-state="idle" | "loading" | "error"`. Nie zostawiaj
  atrybutu pustego ani `undefined`. Selektory CSS piszemy na konkretne wartości
  (`[data-state="loading"]`), a nie na samą obecność atrybutu.
- Element, który ma się pojawić albo zniknąć, renderuj warunkowo (`v-if`), a nie chowaj stylem.
- `<a href>` tylko do nawigacji. Akcja (zapis, przełączenie, otwarcie formularza) to
  `<button type="button">` albo `<button type="submit">` w formularzu.

## jQuery (v1)

- Wersja 3.7.1. Używaj `.on()` / `.off()`. Nie używaj zdeprecjonowanych `.bind()`, `.unbind()`,
  `.delegate()`.
- Nie dokładaj nowych animacji w JS. Nowego kodu z `fadeIn`, `fadeOut`, `slideUp`, `animate` nie
  piszemy.

## SCSS i CSS (v2)

- Używaj tokenów `--st-*` z `src/v2/style/_tokens.scss` zamiast wpisywać kolory, odstępy
  i rozmiary. Brakującego tokenu nie dopisuj sam, tylko zaproponuj go w `SOLUTION.md`.
- **Responsywność: nie dopisuj nowych `@media`.** `@media` występuje tylko w `:root`
  w `_tokens.scss` i zmienia wyłącznie tokeny. Responsywność komponentu opieraj na
  `@container`.
- Progi `@container` bierz z mapy `$container-breakpoints` w `src/v2/style/_breakpoints.scss`
  (przykład użycia jest w komentarzu w tym pliku). Nie wpisuj szerokości z ręki.
- `display: flex` tylko dla układu w jednej osi. Układ dwuwymiarowy i kolumny rób na `grid`.
- Nie używaj `transition: all`. Wymieniaj animowane właściwości jawnie, np.
  `transition: opacity var(--st-timing-mild) ease`.
- Stan zmieniaj przez `opacity`, `transform` i `pointer-events`, a nie przez `display` czy
  `visibility`.
- Cień dajesz atrybutem `elevation="low"` albo `elevation="medium"`, a nie przez `box-shadow`
  w komponencie.
- Nie używaj selektora `*` ani `:is()`. Do grupowania selektorów służy `:where()`.
- Klasy CSS: kebab-case, nazwa wywodzi się od rodzica, np. `note-form`, `note-form-counter`,
  `note-form-actions`. W SCSS zagnieżdżaj je przez `&-`. Bez BEM (`__`, `--`) i bez klas
  opisujących wygląd (`red-text`, `big-margin`).
- Kolejność właściwości w bloku: custom properties, `display` i układ, pozycja, wymiary,
  font i tekst, ramka, kolor i tło, interakcja, `transition`, `opacity`, `z-index`.
