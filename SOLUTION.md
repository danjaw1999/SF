# Rozwiązanie

Numery linii odnoszą się do aktualnego `main`. Każde zgłoszenie ma osobny commit z opisem
przyczyny i poprawki.

## Część 1. Zgłoszenia

### Z1
- Przyczyna: `saveContact` budował body z `$form.serializeArray()`. Ta metoda pomija
  odznaczone checkboxy, a API zachowuje wartość pól pominiętych w body. `false` nigdy nie
  docierało do serwera, więc odznaczenie „Zgody marketingowej” i „Kontakt aktywny” nie
  działało, a zaznaczanie tak. Dodatkowo zaznaczony checkbox szedł jako string `"on"`, a nie
  boolean.
- Poprawka: body budowane jawnie z listy pól (`src/v1/client-card.js:116-121`): `position`
  i `phone` przez `.val()`, `active` i `marketingConsent` przez `.prop('checked')`, czyli
  zawsze boolean. v2 nie dotyczy (wysyła `{ active: !contact.active }`).
- Rozważane warianty: (1) jawna lista pól – wybrane, bo jest najprostsze i widać w jednym
  miejscu, co idzie do API; (2) `serializeArray()` plus pętla po checkboxach – zostawia
  wartości jako stringi i wymaga osobnej ścieżki dla checkboxów; (3) wysyłanie tylko
  zmienionych pól – lepsze docelowo, opisane w „Co dalej”.

### Z2
- Przyczyna: dane z API trafiały do DOM jako HTML. W v1 `renderClient`, `renderContacts`
  i `renderNotes` sklejały stringi i wstawiały je przez `.html()` / `.append()`, a nazwa
  kontaktu w formularzu szła przez `.html()`. W v2 treść notatki była renderowana przez
  `v-html`. Dlatego `<img onerror>` uruchamiał skrypt (okienko „XSS”), `<b>` pogrubiał
  „pilny”, a część tekstu skopiowana z maila (`<img src=x onerror=…>`) znikała, bo
  przeglądarka zamieniała ją na element obrazka.
- Poprawka:
  - v1: wszystkie miejsca z danymi budują elementy jQuery, a dane wchodzą tylko przez
    `.text()` albo `document.createTextNode()`. Wydzielone `buildContactRow` i `buildNoteItem` (drugie używane też w części 2).
    Wybrałem budowanie elementów zamiast funkcji `escapeHtml()`, bo przy
    escapowaniu łatwo pominąć jedno miejsce.
  - v2: `v-html` zamienione na `{{ note.content }}` (`src/v2/components/NoteList.vue:18`).
  - Łamanie wierszy: `white-space: pre-wrap` i `overflow-wrap: anywhere` na treści notatki
    (`src/v1/legacy.css:106-109`, `NoteList.vue:44-47`).
- Skutek zamierzony: notatka z payloadem pokazuje teraz dosłownie `<img …>` i `<b>pilny</b>`
  jako tekst. To zgodne z wymaganiem „dokładnie tak, jak je wpisano, jako tekst”. Nie
  usuwam znaczników z treści, bo to zmieniałoby dane użytkownika.

### Z3
- Przyczyna: `ContactList.vue` w ogóle nie renderował `contact.sharedWith`, chociaż API
  zwraca to pole, a v1 je pokazuje.
- Poprawka: pod danymi kontaktu wiersz „Kontakt także u: …” z nazwami firm po przecinku,
  renderowany przez `v-if="contact.sharedWith.length > 0"`
  (`src/v2/components/ContactList.vue:19-22`), z ikoną `iconClass('shared', LAYOUT_V2)`.
  Styl na tokenach (`ContactList.vue:79-85`).
- Odstęp ikony od tekstu: `gap: var(--st-spacing-sm)`. Wspólny `src/shared/icons.css:3-8`
  daje ikonie `width: 1em`, a glif emoji jest szerszy, więc wystaje z pudełka i dotyka
  tekstu. Przyczyny nie ruszałem (plik wspólny dla v1 i v2, poza zakresem zgłoszenia) –
  jest w tabeli niżej.

### Z4
- Przyczyna (stan początkowy): tytuł miał `white-space: nowrap`; grid strony miał niejawną
  kolumnę `auto`, która rosła razem z tytułem; treść strony miała sztywne `1fr 1fr`
  (`1fr` = `minmax(auto, 1fr)`, więc kolumna nie zwęża się poniżej zawartości); wiersze
  flex w nagłówku i na liście kontaktów nie zawijały się. Strona robiła się szersza niż
  ekran, a notatki lądowały poza widokiem.
- Poprawka (tylko `@container`, progi z `$container-breakpoints`, bez nowych `@media`):
  - `src/v2/App.vue:62-84`: `.client-page` ma `grid-template-columns: minmax(0, 1fr)`
    i `container-type: inline-size`; treść to jedna kolumna, od `cq-lg`
    `repeat(2, minmax(0, 1fr))`.
  - `src/v2/components/ClientHeader.vue:76-87`: grid jednokolumnowy, od `cq-md`
    `minmax(0, 1fr) auto`; meta z `flex-wrap: wrap` (`:114-119`).
  - `ContactList.vue:41-58`: lista jest kontenerem; wiersz to jedna kolumna, od `cq-sm`
    `minmax(0, 1fr) auto`. `overflow-wrap: anywhere` na tekście (długie e-maile),
    `white-space: nowrap` na numerze telefonu (`:75-77`), żeby nie łamał się w środku.
- Długa nazwa firmy – decyzja: zawijanie z limitem 2 linii (`line-clamp`) i przycisk
  „Pokaż całą nazwę” / „Zwiń” (`ClientHeader.vue:46-56`, `:89-108`).
  - Zwykłe zawijanie bez limitu: przy bardzo długiej nazwie nagłówek zajmuje na telefonie
    dużą część ekranu i spycha treść.
  - Ellipsis w jednej linii + tooltip: ucina koniec nazwy, a tam jest forma prawna, która
    odróżnia podmioty o podobnych nazwach; tooltip nie działa na ekranie dotykowym.
  - Wybrany wariant: nagłówek ma ograniczoną wysokość, a pełna nazwa jest dostępna na
    żądanie, także na dotyku. Pełny tekst jest zawsze w DOM, więc czytnik ekranu czyta
    całość.
  - Przycisk jest renderowany przez `v-if` tylko wtedy, gdy nazwa faktycznie nie mieści się
    w 2 liniach. Sprawdza to `ResizeObserver` (`scrollHeight > clientHeight`,
    `ClientHeader.vue:16-21`, `33-40`), bez nowych zależności. Stan jest w atrybucie
    `data-title="clamped" | "expanded"`, przycisk ma `aria-expanded` i `aria-controls`.
- Próg listy kontaktów: wiersz przełącza się na `cq-sm` (360 px), bo przy `cq-md` (600 px)
  kontakty układałyby się pionowo także na desktopie (przy oknie 1280 px panel ma ok.
  590 px, zmierzone w przeglądarce). Przydałby się próg pośredni ok. 480 px – propozycja tokenu niżej.
- `transition: all` usunięte z `.client-header`: deklaracja była w bloku, który
  przepisywałem, CONVENTIONS jej zakazują, a w nagłówku nic się nie animuje.

### Z5
- Przyczyna: dwa błędy naraz. (1) `applyActiveFilter` chował wiersze przez `fadeOut(200)`
  i zaraz potem liczył `.contact-row:visible`. Animacja jest asynchroniczna, więc wiersze
  w trakcie znikania były jeszcze widoczne i trafiały do licznika. (2) `renderContacts`
  po zapisie kontaktu rysował wszystkie kontakty i wpisywał `contacts.length`, ignorując
  filtr.
- Poprawka: lista i licznik wynikają z danych, a nie ze stanu DOM. `visibleContacts()`
  (`client-card.js:31-37`) filtruje tablicę `contacts`, `renderContacts()` (`:70-75`)
  rysuje wynik i wpisuje jego długość do `#contacts-count`. Zmiana filtra wywołuje
  `renderContacts` (`:215`). `applyActiveFilter` usunięte.
- Fade usunięty, bo był źródłem błędu (CONVENTIONS zakazują też nowych animacji w JS,
  więc nie było sensu go odtwarzać). `.bind('change')` zamienione na `.on('change')` –
  ta linia i tak była zmieniana.

## Część 2. Dodawanie notatki

Decyzje i założenia:

- Wspólny moduł `src/shared/note-validation.js` (czysty JS): `NOTE_MAX_LENGTH`,
  `normalizeNoteContent`, `validateNoteContent` (zwraca `''` albo komunikat),
  `formatNoteCounter`, `resolveNoteSubmitError` (mapuje błąd API na `{ fieldError,
  formError }`). Obie wersje korzystają z tych samych funkcji i komunikatów. Test:
  `tests/note-validation.test.js` (18 przypadków).
- Długość liczona po `trim()`, tak jak robi to serwer. Licznik pokazuje tę samą liczbę,
  a do API idzie treść po `trim()`. Wewnętrzne znaki nowej linii zostają.
- Brak `maxlength` na polu. `maxlength` po cichu ucina wklejany tekst (użytkownik nie
  wie, że stracił końcówkę) i sprawia, że komunikat o limicie nigdy się nie pokaże.
  Zamiast tego licznik zmienia kolor po przekroczeniu, a błąd pojawia się przy wysyłce.
- Błąd pola pojawia się przy wysyłce, a znika w trakcie pisania, gdy treść jest już
  poprawna. Nie pokazuję błędu przy każdym znaku.
- 422: komunikat z `errors.content` trafia przy pole. Z poziomu UI ta ścieżka jest
  nieosiągalna, bo walidacja po stronie klienta jest taka sama jak na serwerze. Obsługa
  jest zaimplementowana i pokryta testem jednostkowym `resolveNoteSubmitError`.
- 500, brak sieci i 422 bez `errors.content`: ogólny komunikat „Nie udało się zapisać
  notatki. Spróbuj ponownie.”; treść zostaje w polu, przycisk się odblokowuje.
- Podwójne kliknięcie: synchroniczna blokada przed wysłaniem żądania (`NoteForm.vue:46-48`,
  `client-card.js:157-159`), do tego `disabled` na przycisku, tekst „Zapisywanie…”
  i `readonly` na polu na czas zapisu.
- v2: `src/v2/components/NoteForm.vue`, prop `clientId`, emit `created`. Stan w
  `data-state="idle" | "submitting" | "error"`, licznik w `data-limit="within" |
  "exceeded"`, błędy renderowane przez `v-if` z `role="alert"`, `aria-invalid`
  i `aria-describedby` na polu. `App.vue:28-30` dokłada notatkę na początek listy.
- v1: statyczny markup w `v1.html:75-84` na klasach Bootstrapa, logika w stylu pliku
  (`var`, `.on()`, bez animacji) w `client-card.js:134-194`.
- v1: notatka dodana zanim załaduje się lista nie ginie – odpowiedź `getNotes` jest
  scalana z tym, co już jest w `notes` (`client-card.js:203-209`). W v2 formularz
  pojawia się dopiero po załadowaniu danych, więc problem nie występuje.
- Brak testów komponentów: środowisko testów to `node` (`vite.config.js:18`). Testy
  formularza wymagałyby jsdom i `@vue/test-utils`, czyli nowych zależności. Zachowanie
  formularzy sprawdziłem ręcznie w przeglądarce w obu wersjach.
- Nie dodałem żadnych zależności npm. `package-lock.json` zmienił się po `npm install`
  (pole `engines.node`).

## Inne zauważone problemy

Zgodnie z CONVENTIONS („Inne problemy opisz, zamiast naprawiać je przy okazji”) naprawiłem
tylko trzy rzeczy poza zakresem zgłoszeń; uzasadnienie jest w ostatniej kolumnie.

| Plik | Problem | Naprawione? Dlaczego? |
|---|---|---|
| `src/v2/components/ClientHeader.vue` (pierwotnie `:37`) | `transition: all`, zakazane w CONVENTIONS | Tak (Z4) – deklaracja była w bloku przepisywanym w Z4, a nic się tam nie animuje |
| `src/v1/client-card.js:15-17` | ikony v1 bez `aria-hidden` (czytnik ekranu czyta glify) | Tak (Z2) – te same linie były przepisywane; `buildIcon` dodaje `aria-hidden="true"` |
| `src/v1/client-card.js` (pierwotnie `:45-57`) | `fadeIn`/`fadeOut` w filtrze kontaktów | Tak (Z5) – animacja była przyczyną błędu licznika |
| `src/shared/icons.css:3-8` | `.ico { width: 1em }`, a emoji jest szersze: glif wystaje i dotyka tekstu („👤Anna Nowak” w `ClientHeader.vue:60`, ikona w meta notatki `NoteList.vue:15`) | Nie – plik wspólny dla v1 i v2; w Z3 obejście przez `gap` tylko w nowym wierszu |
| `src/shared/icons.js:10` | `toggle` nie ma wpisu dla v2 (klasa `.ico-toggle` istnieje w `icons.css:20`) – ikona w `ContactList.vue:29` się nie pokazuje | Nie – opisane (CONVENTIONS) |
| `src/v2/components/ContactList.vue:28` | akcja jako `<a href="#">` bez `preventDefault`: dopisuje `#` do adresu i przewija na górę; powinien być `<button type="button">` | Nie – opisane (CONVENTIONS) |
| `v1.html:64`, `src/v1/client-card.js:224-226` | „Anuluj” jako `<a href="#">` bez `preventDefault` | Nie – opisane (CONVENTIONS) |
| `src/v1/client-card.js:65` | „Edytuj” jako `<a href="#">` (akcja, nie nawigacja) | Nie – opisane (CONVENTIONS) |
| `src/v2/App.vue:36` | `data-state` ma wartość `undefined` poza ładowaniem – łamie zasadę atrybutu stanu z wartością w każdym stanie | Nie – opisane (CONVENTIONS) |
| `src/v2/App.vue:15-21` | `load()` bez obsługi błędu – przy błędzie API „Ładowanie karty klienta…” zostaje na stałe | Nie – opisane (CONVENTIONS) |
| `src/v2/App.vue:23-26` | `toggleContact` bez obsługi błędu i bez blokady podwójnego kliknięcia | Nie – opisane (CONVENTIONS) |
| `src/v1/client-card.js:197-209` | `getClient` / `getNotes` bez `.catch` – „Ładowanie…” zostaje na stałe | Nie – opisane (CONVENTIONS) |
| `src/v1/client-card.js:112-132` | zapis kontaktu bez blokady podwójnego wysłania | Nie – opisane (CONVENTIONS) |
| `src/v1/client-card.js:130`, `src/shared/api.js:11` | brak sieci: `fetch` rzuca `TypeError`, a formularz kontaktu pokazuje surowe „Failed to fetch” po angielsku | Nie – opisane (CONVENTIONS) |
| `src/v1/client-card.js:99` | `contacts.find` może zwrócić `undefined`, kolejna linia rzuci wyjątek | Nie – opisane (CONVENTIONS) |
| `src/v1/client-card.js:109`, `:225` | istniejące `fadeIn` / `fadeOut` formularza kontaktu | Nie – istniejący kod, nie przepisuję go pod konwencje |
| `src/v2/components/ContactList.vue:14` | `:key="index"` zamiast `contact.id` | Nie – opisane (CONVENTIONS) |
| `src/v2/App.vue:66` | `max-width: 1200px` wpisane z ręki | Nie – brak tokenu, propozycja niżej |
| `src/v2/components/ContactList.vue:66`, `src/v2/style/app.scss:59` | odstęp `2px` wpisany z ręki | Nie – brak tokenu poniżej `--st-spacing-xs`, propozycja niżej |
| `src/v2/style/app.scss:35`, `:44`, `:49` | `.btn:hover` zmienia tło także wtedy, gdy przycisk jest `disabled` (widać to na „Zapisywanie…”) | Nie – styl wspólny, opisane (CONVENTIONS) |
| `src/v1/legacy.css:65-67` | `.v1-inactive { color: #999 }` jest nadpisywane przez kolor komórek z Bootstrapa (`.table td`) – nieaktywne wiersze w v1 wyglądają jak aktywne | Nie – opisane (CONVENTIONS) |
| `src/v1/legacy.css:66`, `ContactList.vue:60-62` | kontrast tekstu nieaktywnych kontaktów poniżej WCAG AA (ok. 2,85:1 dla `#999`, ok. 3,07:1 dla `--st-font-color-muted` na białym tle) | Nie – wymaga decyzji o kolorach / tokenach |
| `v1.html:32-42` | tabela z 4 kolumnami bez wrappera przewijania – na 375 px (webview aplikacji mobilnej) tabela ma ok. 516 px przy ok. 334 px miejsca, strona przewija się w poziomie (zmierzone w przeglądarce) | Nie – poza zakresem zgłoszeń (Z4 dotyczy v2); pierwszy kandydat do poprawki, bo dotyczy aplikacji mobilnej |
| `v1.html:38` | pusty `<th>` kolumny akcji | Nie – opisane (CONVENTIONS) |
| `v1.html:65` | komunikat formularza kontaktu bez `role="status"` / `aria-live`; sukces i błąd wyglądają tak samo | Nie – opisane (CONVENTIONS) |
| v2 ogólnie | brak edycji kontaktu, filtra „tylko aktywne” i licznika kontaktów (różnica funkcji względem v1) | Nie – nowa funkcja, poza zakresem |
| `vite.config.js:18` | środowisko testów `node` – nie da się testować komponentów bez nowych zależności | Nie – wymaga zależności npm |
| `v2.html:8` | `data-theme="light"` nie jest nigdzie używane | Nie – opisane (CONVENTIONS) |

Brakujące tokeny (proponuję, nie dodawałem):

- odstęp poniżej `--st-spacing-xs`, np. `--st-spacing-2xs: 2px` (dziś `2px` z ręki
  w `ContactList.vue:66` i `app.scss:59`),
- maksymalna szerokość strony, np. `--st-page-max-width: 1200px` (`App.vue:66`),
- próg pośredni w `$container-breakpoints`, ok. 480 px (między `cq-sm` 360 a `cq-md` 600) –
  dla wiersza kontaktu.

## Co dalej, gdybym miał więcej czasu

- Naprawa problemów z tabeli, w kolejności: akcje jako `<button>` zamiast `<a href="#">`;
  obsługa błędów ładowania w v1 i v2 (dziś loader zostaje na stałe); kontrast WCAG AA;
  tabela v1 na 375 px w webview aplikacji mobilnej; nieaktywne wiersze v1, które wyglądają
  jak aktywne; brakujące w v2 funkcje z v1 (edycja kontaktu, filtr, licznik).
- Testy e2e (np. Playwright) dla Z1–Z5 i formularza notatki w obu wersjach. Wszystko to
  sprawdzałem teraz ręcznie w przeglądarce: zapis odznaczonych checkboxów, licznik
  z filtrem, brak alertu XSS, brak przewijania w poziomie na 360 px, podwójne kliknięcie,
  błąd 500 i brak sieci.
- Testy komponentów (`NoteForm`, `ClientHeader`) – wymagają jsdom i `@vue/test-utils`,
  czyli decyzji o nowych zależnościach.
- PATCH kontaktu tylko ze zmienionymi polami. Dziś formularz v1 wysyła wszystkie cztery
  pola, więc może nadpisać zmianę zrobioną w tym czasie przez innego użytkownika.
- Dodatkowe warstwy ochrony przed XSS: nagłówek CSP, reguła ESLint `vue/no-v-html` i zakaz
  `.html()` z danymi w v1, walidacja / sanityzacja po stronie backendu.
- Pole notatki: ewentualnie miękki limit przy wpisywaniu (wyraźniejsze ostrzeżenie przed
  wysyłką) zamiast `maxlength`.
- Uzgodnienie i dodanie proponowanych tokenów (odstęp 2 px, `max-width` strony, próg
  ok. 480 px), potem przełączenie wiersza kontaktu na nowy próg.

## Narzędzia AI

Korzystałem z Claude Code (Anthropic) jako asystenta:

Każdą zmianę przejrzałem, sprawdziłem w przeglądarce i zatwierdziłem przed commitem.
Decyzje (m.in. sposób pokazania długiej nazwy, numer telefonu bez łamania, zakres poprawek
poza zgłoszeniami) podejmowałem sam.

## Czas pracy

Łącznie ok. 1 godz.
