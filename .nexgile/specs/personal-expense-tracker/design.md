# Design: Personal Expense Tracker

## Overview

A one-page browser app for one person. It is plain HTML, CSS and JavaScript with no build step, no framework, no login and no server. The page loads its expenses from the browser's localStorage, shows this month's total at the top, an add form, and the list of expenses newest first. Every change is written back to localStorage straight away.

The whole app is three files served as static files from the app's root: `index.html`, `styles.css` and `app.js`. There is no database and no network call: the only storage is the browser's localStorage.

## Architecture

- `index.html` holds the page structure: the total at the top, the add form (amount, category, date, Save) and the expense list. It links `styles.css` and `app.js`.
- `app.js` holds all the logic: reading and writing localStorage, rendering the total and the list, validating the form, adding an expense and deleting one.
- `styles.css` holds the look described in `## Look and feel`, built on the CSS variables task 1 writes.

The page is served by a tiny static file server for local use, so the app opens at `/` and the person can reload it. The server serves files only; it holds no data and answers no API call.

```mermaid
flowchart LR
  Person[The person] --> Page[index.html]
  Page --> App[app.js]
  App --> Store[localStorage]
  App --> View[Total and expense list]
```

## Components and Interfaces

### Storage module (in `app.js`)

- `loadExpenses()` reads the key `expenses` from localStorage and returns an array of expense objects. A missing key returns an empty array. A value that is not valid JSON returns an empty array.
- `saveExpenses(expenses)` writes the array to the key `expenses` as JSON. If the write throws (storage full or blocked), it returns `false` and the caller shows the message "Your browser could not save your expenses".
- Every read and write is wrapped so that a storage error never breaks the page (Requirement 4.3).

### Expense record

```json
{
  "id": "string, unique per expense",
  "amount": 12.5,
  "category": "Food",
  "date": "2026-12-08",
  "createdAt": 1765180000000
}
```

- `id` is a unique string made when the expense is added.
- `amount` is a number greater than zero.
- `category` is exactly one of `Food`, `Travel`, `Bills`, `Other`.
- `date` is an ISO date string `YYYY-MM-DD` from the date field.
- `createdAt` is the time the expense was added, used to order two expenses with the same date (Requirement 2.4).

### Rendering

- `renderTotal(expenses)` sums the `amount` of the expenses whose `date` falls in the current calendar month (in the browser's time zone) and shows it at the top with a currency symbol and two decimals. With no expenses it shows `0.00`.
- `renderList(expenses)` sorts a copy of the expenses by `date` descending, then by `createdAt` descending, and shows each with its amount, category and date and a Delete button. With no expenses it shows "No expenses yet".
- `formatAmount(value)` returns the value with two decimals and a plain currency symbol.

### Form handling

- On Save, the handler reads the amount, category and date fields and checks them in this order: amount empty → "Enter an amount"; amount not a number greater than zero → "Enter an amount greater than zero"; date empty → "Pick a date"; no category → "Pick a category". On the first failure it shows that message and adds nothing.
- When all three are valid, it adds the expense, saves the list, re-renders the total and the list, and clears the form.

### Delete handling

- Each list row's Delete button removes that expense by `id`, saves the list, and re-renders the total and the list.

## Data Models

One record type, `Expense`, stored as a JSON array under the localStorage key `expenses`. The fields are those in `## Components and Interfaces`. No other data is stored.

## Error Handling

- A failed localStorage write shows "Your browser could not save your expenses" and leaves the page usable (Requirement 4.3).
- A localStorage value that cannot be parsed is treated as no expenses, so the page still opens.
- A form field that fails validation shows its message and adds nothing (Requirement 1.4–1.7).

## Testing Strategy

- Unit tests run in Node with the built-in `node --test` runner, against the pure functions in `app.js` (validation, month total, sorting, formatting). localStorage is replaced with a small in-memory stub in the tests.
- The page is checked in the browser by Greenfield's Tester, which saves its journeys in `e2e/`.

## Build and run
Install: none
Test: node --test
Run locally: yes
Dev: npx serve . -l %PORT%
Port variable: PORT
Health path: /
Devices: desktop
Deploy: none

## Look and feel

A calm, clean finance app: a light page, one card for the total, one card for the add form and one for the list, with clear type and generous spacing.

- Background: #F5F7FA
- Surface: #FFFFFF
- Text: #1F2933
- Primary: #2563EB
- Error: #DC2626
- Success: #16A34A
- Font: Inter, system-ui, -apple-system, Segoe UI, sans-serif
- Spacing: 8px
- Corner radius: 10px

Buttons: the primary Save button is filled with Primary and white text; on hover it darkens, on focus it shows a visible outline, on press it darkens further, and when disabled it is greyed out. Delete buttons are small, outlined in Error colour, and turn filled on hover. Fields: white with a 1px border in a light grey, a visible focus ring in Primary, and a label above each. The list is a set of rows with a thin divider, the amount on the right in bold, the category and date on the left in muted text.

### Layout on a desktop

The page is a single centred column about 640px wide. The total card sits at the top with the month label and the amount in large type. Below it the add form lays amount, category and date in one row with Save at the end. Below that the expense list fills the rest of the column, newest first, each row with its details and a Delete button.

### Layout on a phone

The same column fills the screen width with 16px side padding. The total card is at the top, the add form stacks its fields one above the other with a full-width Save button, and the list follows below with each row wrapping its details above the Delete button.

## Assumptions

- The app is served locally by a static file server (`npx serve`) so it opens at `/`; it holds no data and makes no network call.
- The currency symbol is a plain `$` with two decimals, as the brief leaves the currency open.
- The app is used on a desktop or laptop browser, so `Devices` is `desktop`.
