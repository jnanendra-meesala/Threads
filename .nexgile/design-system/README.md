# Personal Expense Tracker: design system

Written by Nexgile Greenfield from the `## Look and feel` section of the app's approved Design.

Pages made for this project (previews, reports, diagrams, dashboards) use these values. What a person
names in a request wins for what it names; everything else comes from here. Edit `tokens.json` and
`design-system.json` to change it: this file describes them.

Read from:

- `.nexgile/specs/personal-expense-tracker/design.md`

## Colours, light theme

| Token | Value |
| --- | --- |
| background | `#F5F7FA` |
| surface | `#FFFFFF` |
| text | `#1F2933` |
| primary | `#2563EB` |
| error | `#DC2626` |
| success | `#16A34A` |

## Colours, dark theme

None given: pages make one from the light colours.

## Fonts

Named by family, then the fallbacks. A page takes a face only from the bundled kit; a family the kit does not have uses its fallbacks.

- body: Inter, system-ui, -apple-system, Segoe UI, sans-serif

## Spacing

| Token | Value |
| --- | --- |
| base | `8px` |

## Corner radius

| Token | Value |
| --- | --- |
| base | `10px` |

## Components

- Buttons: the primary Save button is filled with Primary and white text; on hover it darkens, on focus it shows a visible outline, on press it darkens further, and when disabled it is greyed out. Delete buttons are small, outlined in Error colour, and turn filled on hover. Fields: white with a 1px border in a light grey, a visible focus ring in Primary, and a label above each. The list is a set of rows with a thin divider, the amount on the right in bold, the category and date on the left in muted text.
