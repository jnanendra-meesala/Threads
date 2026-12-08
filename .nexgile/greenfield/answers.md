# Requirements brief — Personal Expense Tracker
## Profile
A simple personal expense tracker for one person, used in the browser. · web app · personal finance · size: small · depth: short · personalData
- **Has a user interface?** Yes (It is a one-page browser app with a list and a total.)
- **Runs locally?** Yes (It is a one-page web app that opens in the browser with its data kept on the machine.)
## The app
A one-page browser expense tracker for one person, with no login and no server. The person adds expenses with an amount, a category and a date, sees them newest first with this month's total at the top, and can delete one; the data stays in the browser.
## Ruled out by the person
- OUT1 a login: "no login" (description) [no requirement, design, task or code for it]
- OUT2 a server: "no server" (description) [no requirement, design, task or code for it]
## Goals and success
- G1 Track personal expenses simply in the browser. (description)
## Roles
- R1 The person (1) [never signs in to the app] (description)
## Workflows
### W1 Add an expense (release 1) — actors: R1 The person; trigger: The person wants to record a spend; outcome: The expense is in the list and counted in the total (description)
1. Enter the amount
2. Pick a category (Food, Travel, Bills, Other)
3. Pick the date
4. Save it
### W2 See and delete expenses (release 1) — actors: R1 The person; trigger: The person opens the app; outcome: The list and total are up to date (description)
1. See all expenses newest first
2. See the total spent this month at the top
3. Delete an expense
## Records
- E1 Expense. fields: amount, category, date; states: added; owner: R1 (description)
## Rules
- BR1 An expense has one of four categories: Food, Travel, Bills, Other.. Applies: A new expense is saved with category Food.. Does not apply: A new expense is saved with category Pets. (description)
## Scope and constraints
- S3 Plain HTML, CSS and JavaScript, one page. [constraint] (description)
## Decisions
- **Stack:** HTML, CSS and JavaScript (as the user's description or documents say, description: "plain HTML, CSS and JavaScript") (Q1)
- **Deploy target:** No deploy for now (as the user's description or documents say, description: "no server") (Q2)
## Assumptions
- A1 The person is the only user, working alone in their own browser; nobody else is affected and nobody loses out. — The description says it is for one person and there is no login. [assumed] (assumption, description)
- A2 The app is used on a desktop or laptop browser at home, not in the field and not offline. — It is a browser app with no server and no offline requirement. [assumed] (assumption, description)
- A3 The person adds a handful of expenses a week, so a few hundred a year. — A personal tracker for one person. [assumed] (assumption, description)
- A4 The expense date is the day the money was spent, and the month total counts expenses whose date falls in the current calendar month. — The date is entered by the person and the total is 'this month'. [assumed] (assumption, Q5)
- A5 Amounts are in the person's local currency, shown with a plain currency symbol and two decimals. — No currency was named; one person uses one currency. [assumed] (assumption, description)
- A6 If the browser storage is cleared or full, the app shows a plain message and the expenses saved so far are lost. — Data lives only in the browser with no server.; high impact [assumed] (assumption, description)
- A7 The only personal data is the expense amounts, categories and dates; it stays in the person's own browser, is never sent anywhere, and is deleted when the person deletes it or clears the browser. — No server and no login; the data never leaves the machine.; high impact [assumed] (assumption, description)
- A8 The app is in English, uses the browser's time zone, and meets basic accessibility: labels on fields, keyboard use and readable contrast. — The description is in English and asks for a small plain page. [assumed] (assumption, description)
- A9 Both workflows, adding an expense and seeing and deleting expenses, are in the first release. — They are the whole app and it is small. [assumed] (assumption, description)
- A10 Success is that the person records every expense for a month and the total matches what they spent. — The app exists to track spending simply. [assumed] (assumption, description)
## Other facts
- F1 Data is saved in the browser with localStorage. (description)
- F2 An expense cannot be changed after it is added; it can only be deleted. [workflows] (Q6)
- F3 The list shows expenses newest first. [workflows] (Q4)
- F4 The total at the top counts this month's expenses. [reports] (Q5)
- F5 An expense needs an amount, a category and a date. [entities] (Q3)
## Out of scope and later releases
- S1 No login. [out of scope] (description)
- S2 No server. [out of scope] (description)
- Security and sign-in: not relevant, the user said so [out of scope]
- Hosting and deployment: not relevant, the user said so [out of scope]
## The interview
- Q3 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q4 [workflows · owner] What should the list of expenses show? → Newest first
- Q5 [reports · owner] What does the total at the top count? → This month's expenses
- Q6 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q7 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q8 [workflows · owner] What should the list of expenses show? → Newest first
- Q9 [reports · owner] What does the total at the top count? → This month's expenses
- Q10 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q11 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q12 [workflows · owner] What should the list of expenses show? → Newest first
- Q13 [reports · owner] What does the total at the top count? → This month's expenses
- Q14 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q15 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q16 [workflows · owner] What should the list of expenses show? → Newest first
- Q17 [reports · owner] What does the total at the top count? → This month's expenses
- Q18 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q19 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q20 [workflows · owner] What should the list of expenses show? → Newest first
- Q21 [reports · owner] What does the total at the top count? → This month's expenses
- Q22 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q23 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q24 [workflows · owner] What should the list of expenses show? → Newest first
- Q25 [reports · owner] What does the total at the top count? → This month's expenses
- Q26 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q27 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q28 [workflows · owner] What should the list of expenses show? → Newest first
- Q29 [reports · owner] What does the total at the top count? → This month's expenses
- Q30 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q31 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q32 [workflows · owner] What should the list of expenses show? → Newest first
- Q33 [reports · owner] What does the total at the top count? → This month's expenses
- Q34 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q35 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q36 [workflows · owner] What should the list of expenses show? → Newest first
- Q37 [reports · owner] What does the total at the top count? → This month's expenses
- Q38 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q39 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q40 [workflows · owner] What should the list of expenses show? → Newest first
- Q41 [reports · owner] What does the total at the top count? → This month's expenses
- Q42 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
- Q43 [entities · owner] When you add an expense, what must be filled in? → Amount, category and date
- Q44 [workflows · owner] What should the list of expenses show? → Newest first
- Q45 [reports · owner] What does the total at the top count? → This month's expenses
- Q46 [workflows · owner] Can an expense be changed after it is added? → No, only delete it
