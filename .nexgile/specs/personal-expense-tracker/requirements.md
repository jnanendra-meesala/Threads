# Requirements: Personal Expense Tracker

## Requirement 1: Add an expense

**User Story:** As the person, I want to add an expense with an amount, a category and a date, so that I can record what I spent.

_Source: W1, E1, BR1, F5, G1_

### Acceptance Criteria

1. THE SYSTEM SHALL show an add form with an amount field, a category selector and a date field, and a Save button.
2. THE SYSTEM SHALL offer exactly four categories in the category selector: Food, Travel, Bills and Other.
3. WHEN the person clicks Save with an amount, a category and a date filled in THE SYSTEM SHALL add the expense to the list and clear the form.
4. WHEN the person clicks Save with the amount field empty THE SYSTEM SHALL keep the expense out of the list and show the message "Enter an amount".
5. WHEN the person clicks Save with the amount field holding a value that is not a number greater than zero THE SYSTEM SHALL keep the expense out of the list and show the message "Enter an amount greater than zero".
6. WHEN the person clicks Save with the date field empty THE SYSTEM SHALL keep the expense out of the list and show the message "Pick a date".
7. WHEN the person clicks Save with no category chosen THE SYSTEM SHALL keep the expense out of the list and show the message "Pick a category".
8. WHEN the person saves an expense THE SYSTEM SHALL store it in the browser's localStorage so that it is still in the list after the page is reloaded.

## Requirement 2: See the expenses and this month's total

**User Story:** As the person, I want to see all my expenses newest first with the total I spent this month at the top, so that I know where my money went.

_Source: W2, F3, F4, E1, G1_

### Acceptance Criteria

1. THE SYSTEM SHALL show the total spent this month at the top of the page, as a currency amount with two decimals.
2. THE SYSTEM SHALL count in the total only the expenses whose date falls in the current calendar month.
3. WHEN the person opens the page THE SYSTEM SHALL show every saved expense in a list, newest first by date.
4. WHEN two expenses have the same date THE SYSTEM SHALL list the one added later above the one added earlier.
5. THE SYSTEM SHALL show each expense in the list with its amount, its category and its date.
6. WHEN the person saves an expense THE SYSTEM SHALL update the total at the top to include it.
7. WHEN the person opens the page with no saved expenses THE SYSTEM SHALL show the total as 0.00 and the message "No expenses yet".

## Requirement 3: Delete an expense

**User Story:** As the person, I want to delete an expense, so that I can remove one I recorded by mistake.

_Source: W2, F2, E1_

### Acceptance Criteria

1. THE SYSTEM SHALL show a Delete button on each expense in the list.
2. WHEN the person clicks the Delete button of an expense THE SYSTEM SHALL remove that expense from the list.
3. WHEN the person deletes an expense THE SYSTEM SHALL update the total at the top to leave it out.
4. WHEN the person deletes an expense THE SYSTEM SHALL remove it from the browser's localStorage so that it does not come back after the page is reloaded.
5. THE SYSTEM SHALL not offer a way to change an expense after it is added.

## Requirement 4: Keep the data in the browser

**User Story:** As the person, I want my expenses kept in my own browser, so that they are there the next time I open the app and never leave my machine.

_Source: F1, A6, A7, S3_

### Acceptance Criteria

1. THE SYSTEM SHALL keep every expense in the browser's localStorage and send no expense data anywhere.
2. WHEN the person opens the page THE SYSTEM SHALL load the saved expenses from localStorage and show them in the list and the total.
3. IF localStorage cannot be read or written THEN THE SYSTEM SHALL show the message "Your browser could not save your expenses" and keep the page usable.

## Requirement 5: Open the app

**User Story:** As the person, I want to open the app at its address and start using it straight away, so that I can record an expense without signing in.

_Source: R1, S3, A8_

### Acceptance Criteria

1. WHEN the person opens the app's address `/` THE SYSTEM SHALL show the expense tracker page with the total at the top, the add form and the list.
2. THE SYSTEM SHALL show the page without asking the person to sign in.
3. THE SYSTEM SHALL label the amount, category and date fields and let the person use the form and the list with the keyboard alone.

## Later releases

- S1 No login.
- S2 No server.

## Assumptions

- The expense date is the day the money was spent, and "this month" means the current calendar month in the browser's time zone (A4).
- Amounts are in the person's local currency, shown with a plain currency symbol and two decimals (A5).
- The app is used on a desktop or laptop browser at home (A2), and is in English (A8).
- An expense cannot be changed after it is added, only deleted (F2).
- If the browser storage is cleared or full, the expenses saved so far are lost and the app shows a plain message (A6).
