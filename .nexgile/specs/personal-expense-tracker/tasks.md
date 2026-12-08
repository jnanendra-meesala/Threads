# Tasks: Personal Expense Tracker

- [ ] 1. Project setup
  - [ ] 1.1 Create the page skeleton, shared styles and test setup
    - Create `index.html` with the page structure (a total card at the top, an add form with amount, category and date fields and a Save button, and an empty expense list), linking `styles.css` and `app.js`; create `styles.css` with the colours, font, spacing and corner radius of `## Look and feel` as CSS variables on `:root`; create `app.js` with the storage module (`loadExpenses()`, `saveExpenses()`) over the localStorage key `expenses`, wrapped so a storage error never breaks the page.
    - Add `README.md` with the commands of `## Build and run`, a `.gitignore` that includes `.env`, and an `e2e/` folder holding a `.gitkeep` that `node --test` leaves out.
    - Add `tests/storage.test.js` with a small in-memory localStorage stub, checking that a missing key loads as an empty array, that a saved array loads back, and that an unparseable value loads as an empty array.
    - _Requirements: 4.1, 4.2, 4.3_
    - _Files: index.html, styles.css, app.js, README.md, .gitignore, e2e/.gitkeep, tests/storage.test.js_
    - _Verify: node --test tests/storage.test.js_
    - _Area: setup_

- [ ] 2. Add an expense
  - [ ] 2.1 Build the add form with validation and saving
    - Build the add form in `index.html` and its logic in `app.js`: the amount field, the category selector with exactly Food, Travel, Bills and Other, the date field and the Save button, each with a label.
    - On Save, validate in the design's order (amount empty → "Enter an amount"; amount not a number greater than zero → "Enter an amount greater than zero"; date empty → "Pick a date"; no category → "Pick a category"), show the message and add nothing on the first failure; when all three are valid, add the expense with a unique `id` and a `createdAt`, save the list to localStorage, re-render the total and the list, and clear the form.
    - Style the form in `styles.css` in the style of `## Look and feel`: one row of amount, category and date with Save at the end on a desktop, stacked with a full-width Save button on a phone, with hover, focus, pressed and disabled states.
    - Add `tests/add.test.js` covering each validation message and a valid save that adds the expense and clears the form.
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_
    - _Depends: 1.1_
    - _Files: index.html, app.js, styles.css, tests/add.test.js_
    - _Verify: node --test tests/add.test.js_
    - _Area: ui_

- [ ] 3. See the expenses and this month's total
  - [ ] 3.1 Build the total card and the expense list
    - Build the total card and the expense list in `index.html` and `app.js`: `renderTotal()` sums only the expenses whose date falls in the current calendar month and shows it with a currency symbol and two decimals (`0.00` with no expenses); `renderList()` sorts by date descending then `createdAt` descending and shows each expense's amount, category and date; with no expenses it shows "No expenses yet".
    - Load the saved expenses from localStorage when the page opens and render the total and the list; re-render both after an expense is added.
    - Style the total card and the list rows in `styles.css` in the style of `## Look and feel`: the total in large type with the month label, list rows with a thin divider, the amount bold on the right and the category and date muted on the left.
    - Add `tests/list.test.js` covering the month total, the newest-first order with the same-date tie-break, the row contents, the empty state and the reload from localStorage.
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 4.2_
    - _Depends: 1.1_
    - _Files: index.html, app.js, styles.css, tests/list.test.js_
    - _Verify: node --test tests/list.test.js_
    - _Area: ui_

- [ ] 4. Delete an expense
  - [ ] 4.1 Build the Delete button on each expense
    - Add a Delete button to each expense row in `app.js`; clicking it removes that expense by `id`, saves the list to localStorage, and re-renders the total and the list so the deleted expense is left out of both and does not come back after a reload.
    - Offer no way to change an expense after it is added.
    - Style the Delete button in `styles.css` in the style of `## Look and feel`: small, outlined in the Error colour, filled on hover, with a visible focus ring.
    - Add `tests/delete.test.js` covering the removal from the list, the updated total and the removal from localStorage.
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
    - _Depends: 1.1_
    - _Files: app.js, styles.css, tests/delete.test.js_
    - _Verify: node --test tests/delete.test.js_
    - _Area: ui_

- [ ] 5. Open the app
  - [ ] 5.1 Wire the page at `/` and its keyboard use
    - Make `index.html` the page served at `/`, showing the total at the top, the add form and the list with no sign-in step, and wire `app.js` so it loads and renders on page open.
    - Label the amount, category and date fields and make the form and the list usable with the keyboard alone (tab order, Enter to save, Enter or Space on Delete).
    - Add `tests/open.test.js` checking that the page's markup holds the total, the form and the list, that every field has a label, and that the page has no sign-in element.
    - _Requirements: 5.1, 5.2, 5.3_
    - _Depends: 1.1_
    - _Files: index.html, app.js, tests/open.test.js_
    - _Verify: node --test tests/open.test.js_
    - _Area: ui_
