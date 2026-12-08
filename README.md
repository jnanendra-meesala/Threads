# Personal Expense Tracker

A one-page browser app for tracking personal expenses. It is plain HTML, CSS and
JavaScript with no build step, no framework, no login and no server. Every expense
is kept in the browser's localStorage and never leaves the machine.

## Build and run

- **Install:** none
- **Test:** `node --test`
- **Run locally:** yes
- **Dev:** `npx serve . -l %PORT%`
- **Port variable:** `PORT`
- **Health path:** `/`
- **Devices:** desktop
- **Deploy:** none

## Files

- `index.html` — the page structure: the total card, the add form and the expense list.
- `styles.css` — the look and feel, built on the CSS variables on `:root`.
- `app.js` — the logic: reading and writing localStorage, rendering and form handling.
- `tests/` — unit tests run with the built-in `node --test` runner.
- `e2e/` — end-to-end journeys saved by the Tester.

## Tests

```sh
node --test
```

To run a single test file:

```sh
node --test tests/storage.test.js
```
