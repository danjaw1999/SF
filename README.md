# Zadanie rekrutacyjne – Frontend Developer

Dziękujemy za udział w rekrutacji. Zadanie odtwarza w małej skali codzienną pracę w naszym
systemie CRM. Ten sam ekran działa w dwóch wersjach interfejsu, a zgłoszenia od klientów
dotyczą raz jednej, raz obu wersji.

Nie musisz zrobić wszystkiego. Lepiej oddać mniej, ale
starannie, i opisać, czego nie zdążyłeś zrobić.

## Kontekst

Ekran „Karta klienta” pokazuje dane firmy, listę osób kontaktowych i notatki handlowców.

| Wersja             | Pliki                | Technologia                                        | Kto jej używa                                                                        |
| ------------------ | -------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **v1** (klasyczna) | `v1.html`, `src/v1/` | jQuery 3.7.1, HTML sklejany w JS, Bootstrap 5      | część klientów w przeglądarce oraz **aplikacja mobilna** (webview, ekran ok. 375 px) |
| **v2** (nowa)      | `v2.html`, `src/v2/` | Vue 3 (`<script setup>`), SCSS z tokenami `--st-*` | klienci przeniesieni na nowy interfejs                                               |
| wspólne            | `src/shared/`        | czysty JS                                          | obie wersje                                                                          |

v1 jest stopniowo wygaszana, ale nadal działa u klientów i w aplikacji mobilnej. Poprawka
błędu, który występuje w obu wersjach, musi trafić do obu.

Backend zastępuje atrapa API (`mock-api/`) uruchamiana razem z serwerem deweloperskim.
Dane są w pamięci i wracają do stanu początkowego po restarcie serwera. Nie zmieniaj plików
w `mock-api/`.

## Uruchomienie

Wymagany Node.js 20.19 lub nowszy (plik `.nvmrc`).

```bash
npm install
npm run dev
```

Otwórz adres wypisany w konsoli (domyślnie `http://localhost:5173`). Strona startowa prowadzi
do obu wersji. Testy jednostkowe (Vitest) uruchamia `npm test`.

### API

| Metoda | Adres                                  | Opis                                                                                                                                               |
| ------ | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/clients/:id`                     | dane klienta z listą kontaktów; `contacts[].sharedWith` to inni klienci, do których przypisano tę osobę                                            |
| GET    | `/api/clients/:id/notes`               | notatki, od najnowszej                                                                                                                             |
| POST   | `/api/clients/:id/notes`               | body `{ "content": string }`; 201 z notatką, 422 z `{ message, errors: { content } }`, 500 gdy treść zawiera `[500]` (do testowania obsługi błędu) |
| PATCH  | `/api/contacts/:id?clientId=:clientId` | body z polami do zmiany (`active`, `marketingConsent`, `position`, `phone`); **pola pominięte w body zachowują dotychczasową wartość**             |

Każda odpowiedź przychodzi z opóźnieniem ok. 600 ms.

## Część 1. Zgłoszenia z helpdesku

Zgłoszenia przepisaliśmy tak, jak przyszły od klientów. Dla każdego ustal przyczynę i popraw
błąd. W `SOLUTION.md` opisz krótko przyczynę i sposób naprawy.

**Z1. [v1] Nie da się odznaczyć zgody marketingowej**

> Otwieram edycję kontaktu, odznaczam „Zgoda marketingowa”, klikam Zapisz. Widzę „Zapisano.”,
> ale po ponownym otwarciu zgoda dalej jest zaznaczona. Z polem „Kontakt aktywny” jest tak samo.
> Zaznaczanie działa.

**Z2. [v1 i v2] Wyskakujące okienka i znikający tekst**

> Po wejściu na kartę klienta wyskakuje okienko z napisem „XSS”. W jednej notatce brakuje
> części tekstu skopiowanego z maila, a słowo „pilny” jest pogrubione, chociaż nikt go nie
> pogrubiał. W v1 i w v2 jest to samo.

Wymaganie: imiona, nazwy i treść notatek wyświetlają się dokładnie tak, jak je wpisano,
jako tekst. Łamanie wierszy w notatkach ma zostać zachowane (notatka „Spotkanie w siedzibie
klienta” ma kilka linii).

**Z3. [v2] W nowej wersji nie widać, że kontakt jest u innego klienta**

> W starej wersji przy osobie było „Kontakt także u: …” z nazwami firm. W nowej tego nie ma,
> a handlowcy na tej podstawie ustalają, kto się kontaktuje z klientem.

**Z4. [v2] Karta rozjeżdża się na telefonie i w wąskim oknie**

> Przy długiej nazwie firmy strona robi się szersza niż ekran. Trzeba przewijać w bok, a
> notatek w ogóle nie widać, dopóki się nie przewinie. Na telefonie kolumny są ściśnięte.

Wymaganie: karta działa od 360 px szerokości do pełnego ekranu, bez przewijania w poziomie.
Długa nazwa firmy jest czytelna (sposób wybierz sam i uzasadnij). Stosuj się do
`CONVENTIONS.md`, zwłaszcza do zasad responsywności.

**Z5. [v1] Zła liczba kontaktów po włączeniu filtra**

> Zaznaczam „tylko aktywne”. Na liście są 3 osoby, a w nagłówku dalej jest „Kontakty (5)”.
> Po odznaczeniu liczby też się nie zgadzają.

## Część 2. Nowa funkcja: dodawanie notatki

Dodaj formularz dodawania notatki w sekcji „Notatki”, **w obu wersjach**: w v2 jako nowy
komponent Vue, w v1 w stylu istniejącego kodu tej wersji.

Wymagania:

1. Pole wieloliniowe na treść i przycisk „Dodaj notatkę”.
2. Licznik znaków w formacie `120 / 1000`.
3. Walidacja przed wysłaniem: treść nie może być pusta (same spacje to też pusta treść) i może
   mieć najwyżej 1000 znaków. Komunikat błędu jest przy polu.
4. W trakcie wysyłki przycisk jest zablokowany, a użytkownik widzi, że trwa zapis. Podwójne
   kliknięcie nie tworzy dwóch notatek.
5. Błąd 422 z API pokazuje komunikat z `errors.content` przy polu. Błąd 500 i brak połączenia
   pokazują ogólny komunikat, a wpisana treść zostaje w polu.
6. Po sukcesie nowa notatka pojawia się na górze listy bez przeładowania strony, a pole się
   czyści.
7. Reguły walidacji (długość, pusta treść) są w jednym miejscu w `src/shared/` i korzystają
   z nich obie wersje. Napisz do nich test w Vitest.

## Część 3. Opis rozwiązania

Uzupełnij `SOLUTION.md`:

- przyczyny i poprawki dla Z1–Z5,
- decyzje przy części 2,
- inne problemy, które zauważysz w kodzie. **Nie musisz ich naprawiać.** Jeśli coś naprawisz
  poza zakresem zgłoszeń, napisz, dlaczego uznałeś to za konieczne,
- co zrobiłbyś dalej, gdybyś miał więcej czasu,
- czy i jak korzystałeś z narzędzi AI. Możesz z nich korzystać, ale na rozmowie poprosimy
  o omówienie każdej zmiany.

## Zasady

- Przeczytaj `CONVENTIONS.md` przed rozpoczęciem pracy. Ocena obejmuje zgodność z tymi
  zasadami.
- Nie dodawaj zależności npm bez potrzeby. Jeśli dodasz, uzasadnij to w `SOLUTION.md`.
- Nie ładuj skryptów, stylów ani fontów z zewnętrznych CDN.
- Nie zmieniaj plików w `mock-api/`.

## Jak oddać rozwiązanie

1. Zainicjuj repozytorium git w tym katalogu przed pierwszą zmianą (`git init`, commit stanu
   początkowego). Commituj w trakcie pracy. Historia commitów jest częścią oceny.
2. Spakuj katalog do ZIP **bez** `node_modules/` i `dist/`, razem z katalogiem `.git/`.
3. Odeślij plik na adres, z którego dostałeś zadanie.

Pytania do treści zadania możesz wysłać mailem. Jeśli coś jest niejasne, a nie chcesz czekać,
przyjmij rozsądne założenie i zapisz je w `SOLUTION.md`.
