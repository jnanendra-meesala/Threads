# Requirements: Restaurant Management System

## Requirement 1: Sign in and role-based access

**User Story:** As a restaurant staff member, I want to sign in with my username and password and see only the screens my role allows, so that each person can do their work and sensitive figures stay with the owner and manager.

_Source: R1, R2, R3, R4, R5, R6, R7, F7, BR4_

### Acceptance Criteria

1. WHEN the app opens at `/` THE SYSTEM SHALL show the sign-in screen with a username field, a password field and a Sign in button.
2. WHEN a staff member enters a valid username and password and clicks Sign in THE SYSTEM SHALL open the screen for their role: the owner opens the Management dashboard, the manager opens the Management dashboard, the receptionist opens the Tables screen, the waiter opens the Tables screen, the kitchen staff opens the Kitchen display, and the cashier opens the Billing screen.
3. IF a staff member enters a wrong username or password THEN THE SYSTEM SHALL show the message "Invalid username or password" and keep the sign-in screen open.
4. WHILE a staff member is signed in THE SYSTEM SHALL show their name and role in the header and a Sign out button.
5. WHEN a staff member clicks Sign out THE SYSTEM SHALL end the session and return to the sign-in screen.
6. IF a waiter or kitchen staff member opens the Management dashboard, the Reports screen or the Billing screen THEN THE SYSTEM SHALL show the message "You do not have access to this screen" and not show the screen's data.
7. IF a waiter or kitchen staff member tries to change a menu price or a GST rate THEN THE SYSTEM SHALL reject the change and show the message "Only a manager or the owner can change prices and GST rates".
8. WHEN the owner or the manager changes a menu price or a GST rate THE SYSTEM SHALL save the new value and show it on the Menu screen.

## Requirement 2: Tables

**User Story:** As a receptionist or waiter, I want to see every table's status and open, seat and free tables, so that the floor is always clear and no table is seated for two parties at once.

_Source: E2, W1, W2, BR2, M3_

### Acceptance Criteria

1. WHEN a receptionist or waiter opens the Tables screen THE SYSTEM SHALL show every table with its number, seats and status (free, reserved or seated).
2. WHEN a receptionist or waiter clicks a free table and clicks Seat THE SYSTEM SHALL set the table to seated and show it as seated.
3. IF a table is already seated THEN THE SYSTEM SHALL not allow a second party to be seated at it and SHALL show the message "This table is already seated".
4. WHEN a waiter clicks a seated table THE SYSTEM SHALL open the order for that table with the menu to pick dishes from.
5. WHEN the order for a table is closed THE SYSTEM SHALL set the table to free.
6. WHEN a table is freed THE SYSTEM SHALL allow it to be seated again.
7. WHEN a receptionist or waiter filters the Tables screen by status THE SYSTEM SHALL show only the tables with that status.

## Requirement 3: Reservations

**User Story:** As a receptionist, I want to check free tables and record, seat, cancel or release a reservation, so that booked parties get their table and no-shows free it for others.

_Source: E3, E9, W2, BR2_

### Acceptance Criteria

1. WHEN a receptionist opens the Reservations screen THE SYSTEM SHALL show the reservations for the selected date with customer name, phone, party size, time, table and status (booked, seated, cancelled or no-show).
2. WHEN a receptionist picks a date and time THE SYSTEM SHALL show the tables that are free at that time.
3. WHEN a receptionist records a reservation with customer name, phone, party size, time and a free table THE SYSTEM SHALL save it as booked and show it in the list.
4. IF the chosen table is already seated or booked for the same time THEN THE SYSTEM SHALL not save the reservation and SHALL show the message "This table is not free at that time".
5. WHEN a booked party arrives and the receptionist clicks Seat THE SYSTEM SHALL set the reservation to seated and the table to seated.
6. WHEN a booked party does not arrive and 15 minutes have passed since the reservation time THE SYSTEM SHALL let the receptionist click No-show, set the reservation to no-show and set the table to free.
7. WHEN a receptionist clicks Cancel on a booked reservation THE SYSTEM SHALL set it to cancelled and set the table to free.
8. WHEN a customer's phone number matches an earlier reservation THE SYSTEM SHALL show the customer's name and number of visits on the reservation.

## Requirement 4: Menu

**User Story:** As a manager, I want to add and edit dishes with their price, GST rate, availability and recipe quantities, so that the menu the waiters order from matches what the kitchen can make.

_Source: E4, W4, BR1, BR4, X1_

### Acceptance Criteria

1. WHEN a manager opens the Menu screen THE SYSTEM SHALL show every dish with its name, category, price, GST rate and availability.
2. WHEN a manager clicks Add dish and enters a name, category, price, GST rate and recipe quantities THE SYSTEM SHALL save the dish and show it in the list.
3. WHEN a manager edits a dish's price or GST rate THE SYSTEM SHALL save the change and show the new value.
4. WHEN a manager marks a dish unavailable THE SYSTEM SHALL show it as unavailable and not offer it to waiters when they pick dishes.
5. WHEN a manager marks a dish available again THE SYSTEM SHALL offer it to waiters when they pick dishes.
6. WHEN a manager filters the Menu screen by category THE SYSTEM SHALL show only the dishes in that category.
7. IF a dish's name is empty or its price is not greater than zero THEN THE SYSTEM SHALL not save the dish and SHALL show the message "Enter a dish name and a price greater than zero".

## Requirement 5: Take and serve an order

**User Story:** As a waiter, I want to open a table, pick dishes and send the order to the kitchen display, and see when each dish is ready, so that orders reach the kitchen without being called by hand and no dish is missed.

_Source: W1, E1, X1, M1, M2, N2_

### Acceptance Criteria

1. WHEN a waiter clicks a seated table and picks dishes from the menu THE SYSTEM SHALL add each dish to the order with its quantity and show the order total.
2. WHEN a waiter clicks Send to kitchen THE SYSTEM SHALL save the order as open and show it on the Kitchen display within 1 second.
3. WHEN a waiter edits an open order by adding or removing a dish and clicks Send to kitchen THE SYSTEM SHALL update the order on the Kitchen display within 1 second.
4. WHEN kitchen staff mark a dish ready THE SYSTEM SHALL show the dish as ready on the waiter's order screen.
5. WHEN a waiter clicks Close order THE SYSTEM SHALL set the order to closed and show it on the Billing screen.
6. WHEN a waiter opens the Tables screen THE SYSTEM SHALL show the screen within 1 second.
7. IF a waiter tries to send an order with no dishes THEN THE SYSTEM SHALL not send it and SHALL show the message "Add at least one dish to the order".

## Requirement 6: Kitchen display

**User Story:** As kitchen staff, I want to see every open order and mark each dish started and then ready, so that the kitchen works through orders in the order they arrive and waiters know when to serve.

_Source: W1, EV2, M1, M2_

### Acceptance Criteria

1. WHEN kitchen staff open the Kitchen display THE SYSTEM SHALL show every open order with its table number and dishes, oldest order first.
2. WHEN kitchen staff click Start on a dish THE SYSTEM SHALL mark the dish as started and show it as started.
3. WHEN kitchen staff click Ready on a started dish THE SYSTEM SHALL mark the dish as ready and show it as ready.
4. WHEN a waiter sends a new order or edits an open order THE SYSTEM SHALL show the change on the Kitchen display within 1 second.
5. WHEN an order is closed THE SYSTEM SHALL remove it from the Kitchen display.

## Requirement 7: Bill and settle a table

**User Story:** As a cashier, I want to open a closed order, print a bill with GST and mark it paid, or void and reissue a wrong bill before payment, so that every sale is billed correctly and recorded in the day's figures.

_Source: W3, E5, BR1, BR3, X3, M6, N2_

### Acceptance Criteria

1. WHEN a cashier opens the Billing screen THE SYSTEM SHALL show every closed order that has no paid bill with its table number and order total.
2. WHEN a cashier opens a closed order THE SYSTEM SHALL show a bill with each dish's price, the subtotal, the GST at each dish's rate and the total in Indian rupees.
3. WHEN a dish has a 5% GST rate and a price of 100 rupees THE SYSTEM SHALL show 5 rupees of GST for that dish.
4. WHEN a dish is marked GST-exempt THE SYSTEM SHALL add no GST for that dish.
5. WHEN a cashier clicks Print bill THE SYSTEM SHALL open the browser print view of the bill.
6. WHEN a cashier clicks Mark paid THE SYSTEM SHALL set the bill to paid, record the sale in the day's figures and reduce the stock of each dish's recipe items.
7. WHEN a cashier clicks Void on an unpaid bill THE SYSTEM SHALL set the bill to void and let the cashier reissue a new bill for the order.
8. IF a bill is already paid THEN THE SYSTEM SHALL not allow it to be voided and SHALL show the message "A paid bill cannot be voided".
9. WHEN a cashier opens the Billing screen THE SYSTEM SHALL show the screen within 1 second.

## Requirement 8: Stock and suppliers

**User Story:** As a manager, I want to record deliveries and stock counts, see items below their reorder level and flag short deliveries, so that stock figures match what is on hand and items are ordered before they run out.

_Source: W4, E6, E7, EV4, X4, M4, M5_

### Acceptance Criteria

1. WHEN a manager opens the Stock screen THE SYSTEM SHALL show every stock item with its name, unit, quantity, reorder level, supplier and status (in stock, low or out).
2. WHEN a manager records a delivery against a supplier THE SYSTEM SHALL add the delivered quantity to each item's stock and show the new quantity.
3. WHEN a manager enters a stock count THE SYSTEM SHALL show the difference between the counted quantity and the recorded quantity for each item and save the counted quantity.
4. WHEN an item's quantity falls below its reorder level THE SYSTEM SHALL show the item as low and list it under items to order.
5. WHEN an item's quantity is zero THE SYSTEM SHALL show the item as out and list it under items to order.
6. WHEN a manager records a delivery as short or wrong THE SYSTEM SHALL save the difference and flag the supplier.
7. WHEN a manager opens the Suppliers screen THE SYSTEM SHALL show every supplier with its name, contact, items supplied and status (active or inactive).
8. WHEN a manager adds or edits a supplier THE SYSTEM SHALL save it and show it in the list.

## Requirement 9: Staff shifts

**User Story:** As a manager, I want to set the week's shifts by role and review hours worked, and as a staff member I want to see my shifts and mark them started and ended, so that the rota is published and hours are recorded.

_Source: W5, E8, EV5, X5, M8_

### Acceptance Criteria

1. WHEN a manager opens the Shifts screen THE SYSTEM SHALL show the shifts for the selected week with staff member, role, start, end and status (planned, started or ended).
2. WHEN a manager sets a shift for a staff member with a role, start and end THE SYSTEM SHALL save it as planned and show it in the week's rota.
3. WHEN a manager clicks Publish rota THE SYSTEM SHALL make the week's shifts visible to staff members on their Shifts screen.
4. WHEN a staff member opens the Shifts screen THE SYSTEM SHALL show only that staff member's published shifts.
5. WHEN a staff member clicks Start on their planned shift THE SYSTEM SHALL set the shift to started and record the start time.
6. WHEN a staff member clicks End on their started shift THE SYSTEM SHALL set the shift to ended and record the end time.
7. WHEN a manager clicks Swap on a planned shift and picks another staff member THE SYSTEM SHALL move the shift to that staff member and show the updated rota.
8. WHEN a manager opens the Hours worked view THE SYSTEM SHALL show each staff member's hours worked against their rota hours for the week.

## Requirement 10: Customers

**User Story:** As a receptionist, I want to see each customer's name, phone and number of visits, so that returning customers are recognised and their visits are counted.

_Source: E9, W2_

### Acceptance Criteria

1. WHEN a receptionist opens the Customers screen THE SYSTEM SHALL show every customer with their name, phone and number of visits.
2. WHEN a receptionist searches by name or phone THE SYSTEM SHALL show only the customers that match.
3. WHEN a reservation is saved for a phone number that has no customer record THE SYSTEM SHALL create a customer with that name and phone and a visit count of 1.
4. WHEN a reservation is saved for a phone number that has a customer record THE SYSTEM SHALL add 1 to that customer's visit count.

## Requirement 11: Management dashboard and reports

**User Story:** As the owner or manager, I want a dashboard and daily, weekly and monthly reports that compare orders, kitchen times, table turnover, stock, revenue and staff performance against history and the first-weeks baseline, so that I can see how the restaurant is performing.

_Source: RP1, RP2, RP3, M10, N2_

### Acceptance Criteria

1. WHEN the owner or manager opens the Management dashboard THE SYSTEM SHALL show today's orders, revenue, average kitchen time, table turnover, items below reorder level and staff hours worked.
2. WHEN the owner or manager opens the Management dashboard THE SYSTEM SHALL show each figure against its first-weeks baseline and against the same period last week.
3. WHEN the owner or manager opens the Daily sales report THE SYSTEM SHALL show the day's bills, subtotal, GST and total revenue, fresh to the minute.
4. WHEN the owner or manager opens the Weekly and monthly report THE SYSTEM SHALL show sales and stock figures for the selected week or month, fresh daily.
5. WHEN the owner or manager opens the Management dashboard or a report THE SYSTEM SHALL show it within 3 seconds.
6. WHEN the owner or manager clicks a period on a report THE SYSTEM SHALL show the figures for that period.

## Requirement 12: Application settings

**User Story:** As the owner, I want to set the restaurant's name, GST rates and staff accounts, so that the app matches the restaurant and only the right people can sign in.

_Source: F7, BR4, note1_

### Acceptance Criteria

1. WHEN the owner opens the Settings screen THE SYSTEM SHALL show the restaurant name, the GST rates and the list of staff accounts with their roles.
2. WHEN the owner changes the restaurant name THE SYSTEM SHALL save it and show it in the header.
3. WHEN the owner adds a staff account with a username, password and role THE SYSTEM SHALL save it and let that staff member sign in with that role.
4. WHEN the owner changes a staff member's role THE SYSTEM SHALL apply the new role's access the next time that staff member signs in.
5. IF a staff member other than the owner opens the Settings screen THEN THE SYSTEM SHALL show the message "You do not have access to this screen".

## Requirement 13: Scale, availability and data retention

**User Story:** As the owner, I want the app to keep up with a busy service, keep the restaurant's records for as long as they are needed and recover from a failure, so that the restaurant can rely on it every day.

_Source: N1, N2, N3, E3, E5, E8, E9, F3, F9, F11_

### Acceptance Criteria

1. WHILE 20 staff members are signed in at once THE SYSTEM SHALL answer order actions within 1 second and reports within 3 seconds, and SHALL keep the app's response times within those limits with 40,000 orders recorded in year 1 and 48,000 orders recorded in year 3.
2. THE SYSTEM SHALL keep every order, bill, reservation, shift and customer record for the retention period set for it: bills for 7 years, reservations, shifts and customers for 2 years.
3. WHEN the database is backed up THE SYSTEM SHALL keep a backup no older than 15 minutes during service hours.
4. IF the app fails THEN THE SYSTEM SHALL be restored with no more than 1 hour of recovery time.
5. WHEN the app is opened from another device on the restaurant network THE SYSTEM SHALL serve the same data to every signed-in device.
6. WHEN the app is opened with no network connection THE SYSTEM SHALL show the message "The app needs the restaurant network".

## Assumptions

- Release 1 covers orders, tables and reservations, menu, billing with GST, stock, suppliers, shifts, customers, the management dashboard and reports, and application settings; the reports and dashboard are built in release 1 because the brief's reports RP1–RP3 and quality target M10 are not marked later release.
- The app is in English, uses the restaurant's local time zone and Indian rupees, and meets basic accessibility.
- Payments are taken outside the app; the cashier only marks a bill paid.
- The first-weeks baseline is the average of the first four weeks of recorded sales, kitchen times, table turnover, stock and staff hours.
- The owner is alerted when the app is down by the computer's monitoring; support sees the error log and acts on a user's behalf only with the owner's approval.
- Menu, stock and supplier lists are imported from the current spreadsheets at cutover, and old and new run side by side for one week.
- The app runs on a computer in the restaurant and is reached from desktop and tablet browsers on the restaurant network; it does not work offline.
- A staff member's hours worked are the time between the shift's recorded start and end.
