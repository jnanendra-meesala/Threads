# Requirements brief — Restaurant Management System
## Profile
A restaurant management system for restaurant staff to run day-to-day operations, built with Python, React and a local MySQL database. · internal tool · restaurant management · size: business · depth: standard · existingData
- **Has a user interface?** Yes (The person asked for React screens, so the app has a user interface.)
- **Runs locally?** Yes (It is a web app with a Python API and a local MySQL database that Greenfield can start on the person's machine.)
## The app
A restaurant management system for restaurant staff to run orders, tables, reservations, menu, billing with GST, stock, suppliers and shifts from several devices on the restaurant network. It is built with Python, React and a local MySQL database, with reports and a management dashboard comparing performance against history.
## Goals and success
- G1 Build a complete restaurant management system application. (description)
- M1 Reduce order processing time by 50% within six months of go-live. (50% reduction by month 6) (Q7)
- M2 Reduce incorrect and missed orders by 90% within six months of go-live. (90% reduction by month 6) (Q7)
- M3 Improve table turnover efficiency by 30% within six months of go-live. (30% improvement by month 6) (Q7)
- M4 Reduce food wastage by 25% within six months of go-live. (25% reduction by month 6) (Q7)
- M5 Maintain inventory accuracy above 98% within six months of go-live. (above 98% by month 6) (Q7)
- M6 Reduce billing errors by 95% within six months of go-live. (95% reduction by month 6) (Q7)
- M7 Reduce manual administrative work by 70% within six months of go-live. (70% reduction by month 6) (Q7)
- M8 Improve staff scheduling efficiency by 40% within six months of go-live. (40% improvement by month 6) (Q7)
- M9 Increase customer satisfaction by 30% within six months of go-live. (30% increase by month 6) (Q7)
- M10 Generate daily, weekly and monthly sales reports automatically, with real-time visibility into orders, kitchen operations, available tables, inventory, revenue and staff performance, and a management dashboard comparing metrics against historical data and baselines set in the first weeks. (by month 6) (Q7)
## Roles
- R1 Restaurant staff (all restaurant staff) (Q3)
- R2 Owner (1) (Q7)
- R3 Manager (1 to 2) (Q7)
- R4 Receptionist (1 to 2) (Q7)
- R5 Waiter (4 to 8) (Q7)
- R6 Kitchen staff (3 to 6) (Q7)
- R7 Cashier (1 to 2) (Q7)
- R8 Customer (many) [never signs in to the app] (Q7)
## Permissions
- R2 Owner may change menu prices and GST rates (assumption)
- R3 Manager may change menu prices and GST rates (assumption)
- R5 Waiter may not change menu prices and GST rates, void a bill (assumption)
- R7 Cashier may void a bill (assumption)
## Business events
- EV1 An order is placed at a table. [assumed] (assumption)
- EV2 The kitchen marks a dish ready. [assumed] (assumption)
- EV3 A bill is requested and settled at the cashier. [assumed] (assumption)
- EV4 Stock falls below its reorder level. [assumed] (assumption)
- EV5 A shift starts or ends. [assumed] (assumption)
- EV6 Day end and month end close the sales and stock figures. [assumed] (assumption)
## Workflows
### W1 Take and serve an order (release 1) — actors: R5 Waiter, R6 Kitchen staff; trigger: A customer at a table is ready to order.; outcome: The order is closed and its items are recorded against the table and the stock.; how often: About 80 to 150 orders a day. [assumed] (assumption)
1. The waiter opens the table and picks the dishes from the menu.
2. The app sends the order to the kitchen display.
3. Kitchen staff mark each dish as started and then ready.
4. The waiter is shown the dish is ready and serves it.
5. The waiter closes the order when the table is done.
- A dish runs out or an item is wrong; the waiter edits the order and the kitchen display updates.
- X1 A dish runs out mid-service. [assumed] (assumption)
### W2 Reserve and seat a table (release 1) — actors: R4 Receptionist; trigger: A customer calls or walks in to book a table.; outcome: The table is seated and later freed for the next booking.; how often: About 20 to 40 reservations a day. [assumed] (assumption)
1. The receptionist checks free tables for the time asked.
2. The receptionist records the reservation with name, party size and time.
3. On arrival the receptionist marks the table seated.
4. The table is freed when the order closes.
- A party arrives late or does not come; the receptionist releases the table after 15 minutes.
- X2 A reserved party does not arrive. [assumed] (assumption)
### W3 Bill and settle a table (release 1) — actors: R7 Cashier; trigger: The customer asks for the bill.; outcome: The bill is marked paid and the sale is in the day's figures.; how often: About 80 to 150 bills a day. [assumed] (assumption)
1. The cashier opens the closed order and prints the bill with GST.
2. The cashier takes payment outside the app and marks the bill paid.
3. The app records the sale and reduces stock for the dishes sold.
- The bill is wrong; the cashier voids it and reissues it before payment.
- X3 The bill is wrong after it is printed. [assumed] (assumption)
### W4 Manage menu and stock (release 1) — actors: R3 Manager; trigger: A dish changes, a supplier delivers, or stock is counted.; outcome: Menu and stock figures match what is on hand.; how often: Daily deliveries, weekly counts. [assumed] (assumption)
1. The manager adds or edits a dish and its recipe quantities.
2. A delivery is recorded against the supplier and stock rises.
3. A stock count is entered and differences are shown.
4. Items below reorder level are listed for ordering.
- A delivery is short or wrong; the manager records the difference and the supplier is flagged.
- X4 A delivery is short or wrong. [assumed] (assumption)
### W5 Plan staff shifts (release 1) — actors: R3 Manager; trigger: The weekly rota is drawn up.; outcome: The week's rota is published and hours are recorded.; how often: Weekly. [assumed] (assumption)
1. The manager sets the shifts for the week by role.
2. Staff see their shifts in the app.
3. A shift is marked started and ended by the staff member.
4. The manager reviews hours worked against the rota.
- A staff member is absent; the manager swaps the shift and the rota updates.
- X5 A staff member is absent. [assumed] (assumption)
## Records
- E1 Order. fields: items ordered, table, status; states: open → closed; owner: R1 (Q5)
- E2 Table. fields: number, seats, status; states: free → reserved → seated; owner: R4; how many: about 30 tables; kept for: current only [assumed, high impact] (assumption)
- E3 Reservation. fields: customer name, phone, party size, time, table, status; states: booked → seated → cancelled → no-show; owner: R4; how many: about 10,000 a year; kept for: 2 years [assumed, high impact] (assumption)
- E4 Menu item. fields: name, category, price, GST rate, available, recipe; states: available → unavailable; owner: R3; how many: about 100 dishes; kept for: current only [assumed, high impact] (assumption)
- E5 Bill. fields: order, subtotal, GST, total, paid; states: open → paid → void; owner: R7; how many: about 40,000 a year; kept for: 7 years [assumed, high impact] (assumption)
- E6 Stock item. fields: name, unit, quantity, reorder level, supplier; states: in stock → low → out; owner: R3; how many: about 300 items; kept for: current only [assumed, high impact] (assumption)
- E7 Supplier. fields: name, contact, items supplied; states: active → inactive; owner: R3; how many: about 20 suppliers; kept for: current only [assumed, high impact] (assumption)
- E8 Shift. fields: staff member, role, start, end, status; states: planned → started → ended; owner: R3; how many: about 50 a week; kept for: 2 years [assumed, high impact] (assumption)
- E9 Customer. fields: name, phone, visits; states: active; owner: R4; how many: about 5,000 a year; kept for: 2 years [assumed, high impact] (assumption)
## Rules
- BR1 GST is calculated on every bill at the rate set for each menu item.. Applies: A dish with a 5% GST rate adds 5% of its price to the bill.. Does not apply: A dish marked GST-exempt adds nothing. [assumed] (assumption)
- BR2 A table cannot be seated for two parties at once.. Applies: A table already seated cannot take a new reservation for the same time.. Does not apply: A table freed after a bill can be seated again. [assumed] (assumption)
- BR3 A bill can only be voided before it is marked paid.. Applies: An unpaid bill with a wrong item can be voided and reissued.. Does not apply: A paid bill cannot be voided; a refund is handled outside the app. [assumed] (assumption)
- BR4 Only a manager or the owner can change menu prices and GST rates.. Applies: A manager edits a dish price.. Does not apply: A waiter cannot change a price. [assumed] (assumption)
## Quality targets
- N1 [scale] At the busiest moment (Friday and Saturday 7pm to 9pm) about 20 staff are signed in at once; about 40,000 orders and 40,000 bills a year, growing 10% a year.: 20 concurrent users, 40,000 orders in year 1, 48,000 in year 3 [assumed] (assumption)
- N2 [performance] Sending an order to the kitchen display and opening a table should take under 1 second; reports under 3 seconds.: under 1 second for order actions, under 3 seconds for reports [assumed] (assumption)
- N3 [availability] An hour of outage during service costs about a night's takings; maintenance only after closing; at most 15 minutes of data and 1 hour of recovery may be lost.: RPO 15 minutes, RTO 1 hour [assumed] (assumption)
## Reports
- RP1 Daily sales report for the owner and manager to check the day's takings; fresh to the minute. (Q7)
- RP2 Weekly and monthly sales and stock report for the owner; fresh daily. (Q7)
- RP3 Management dashboard comparing orders, kitchen times, table turnover, stock, revenue and staff performance against history and the first-weeks baseline; fresh to the minute. (Q7)
## Scope and constraints
- S1 Built with Python, React and a local MySQL database. [constraint] (description)
- S2 The app covers all parts of running the restaurant together: orders and tables, menu and stock, and staff and shifts. (Q2)
## Decisions
- **Stack:** Python, React and MySQL (as the user's description or documents say, description: "python, react and local db mysql") (Q1)
- **Deploy target:** On a computer in the restaurant (decided by Greenfield; suggested: The app is reached from several devices on the restaurant network and keeps its data in a local MySQL database.) (Q8)
## Risks
- K1 Staff may not adopt the app during busy service; training and a simple order screen are the mitigation. [assumed] (assumption)
- K2 Stock counts may drift from reality; weekly counts and reorder alerts are the mitigation. [assumed] (assumption)
## Other facts
- F1 The person asked for the whole application to be completed and for any implementation issues to be noted and listed after implementation. [scope] (description)
- F2 The person asked for all implementation issues to be fixed. [scope] (description)
- F3 The app is reached from several devices on the restaurant network. [devices] (Q6)
- F4 Today the restaurant runs on paper order pads, a spreadsheet for stock and shifts, and a standalone billing machine; orders are called to the kitchen by hand and stock is counted weekly. [current] [assumed] (assumption)
- F5 Top pains today: missed or wrong orders, slow billing, stock-outs found too late, and no single view of sales and staff performance. [current] [assumed] (assumption)
- F6 Closest products are POS suites such as Toast and Square for Restaurants; copy their table-to-kitchen flow and simple reports, avoid their payment lock-in and heavy setup. [similar] [assumed] (assumption)
- F7 Staff sign in with a username and password; the owner and manager have the widest rights and waiters cannot see sales figures. [security] [assumed, high impact] (assumption)
- F8 The app is in English, uses the restaurant's local time zone and Indian rupees, and meets basic accessibility. [access_i18n] [assumed] (assumption)
- F9 The app runs in a browser on desktop and tablet on the restaurant network; it does not work offline. [devices] [assumed] (assumption)
- F10 The owner is alerted when the app is down; support can see the error log and act on a user's behalf only with the owner's approval. [operations] [assumed] (assumption)
- F11 Menu, stock and supplier lists come across from the current spreadsheets at cutover; old and new run side by side for one week. [migration] [assumed] (assumption)
- F12 Release 1 covers orders, tables and reservations, menu, billing with GST, stock and shifts; reports and analytics come in release 2. [release] [assumed, high impact] (assumption)
## Out of scope and later releases
- S3 The app does not take payments from customers; payments happen elsewhere. [out of scope] (Q4)
## Notes
- note1: For all remaining requirement gathering phases, make reasonable decisions based on industry-standard restaurant management practices. Use Python with FastAPI for the backend, React with TypeScript and Tailwind CSS for the frontend, and MySQL running locally for the database. Include authentication, role-based access, table management, reservations, menu management, order management, kitchen display, billing, GST calculation, inventory, supplier management, employee shifts, customer management, reports, analytics and application settings. Create a premium, modern, responsive restaurant management application with realistic sample data. Proceed through all planning and implementation phases. Avoid unnecessary clarification questions and make appropriate technical decisions independently. Maintain an issue log throughout development. Execute the application, test every module, identify defects, fix them and perform regression testing. Provide the completed working application, database scripts, source code, setup instructions, test reports, screenshots and a detailed list of issues encountered and resolved. Never mark untested functionality as completed.
## The interview
- Q2 [scope · owner] Which parts of running the restaurant should the app cover first? → All of them together
- Q3 [stakeholders · owner] Who will use the app? → All restaurant staff
- Q4 [money · owner] Does the app need to take payments from customers? → No, payments happen elsewhere
- Q5 [entities · owner] Should the app keep a record of each order? → Yes, every order
- Q6 [devices · owner] Will the app run on one computer in the restaurant or be reached from several devices? → Several devices on the restaurant network
- Q7 [success · owner] Six months after the restaurant staff start using the app for orders, tables, menu, stock and shifts, what would you want to be able to say has improved, and by how much? → After six months of using the Restaurant Management System, I want to achieve the following business improvements. - Reduce order processing time by 50%. - Reduce incorrect and missed orders by 90%. - Improve table turnover efficiency by 30%. - Reduce food wastage by 25%. - Maintain inventory accuracy above 98%. - Reduce billing errors by 95%. - Reduce manual administrative work by 70%. - Improve staff scheduling efficiency by 40%. - Increase customer satisfaction by 30%. - Generate daily, weekly and monthly sales reports automatically. - Provide real-time visibility into orders, kitchen operations, available tables, inventory, revenue and staff performance. The application should be easy to use for restaurant owners, managers, receptionists, waiters, kitchen staff and cashiers with minimal training. Include an interactive management dashboard to monitor these performance metrics and compare them against historical data. Establish baseline measurements during the initial weeks of operation. The overall goal is to digitise restaurant operations, minimise human errors, improve customer service and increase operational efficiency and profitability.
## Decided by Greenfield (Enough, decide the rest)
- Q8 Where should the restaurant management app run? → Decide for me (settled: On a computer in the restaurant)
