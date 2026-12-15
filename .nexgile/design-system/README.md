# Restaurant Management System: design system

Written by Nexgile Greenfield from the `## Look and feel` section of the app's approved Design.

Pages made for this project (previews, reports, diagrams, dashboards) use these values. What a person
names in a request wins for what it names; everything else comes from here. Edit `tokens.json` and
`design-system.json` to change it: this file describes them.

Read from:

- `.nexgile/specs/restaurant-management-system/design.md`

## Colours, light theme

| Token | Value |
| --- | --- |
| background | `#F7F6F2` |
| surface | `#FFFFFF` |
| text | `#1C1F1D` |
| muted-text | `#5B625D` |
| primary | `#1F6F54` |
| text-on-primary | `#FFFFFF` |
| success | `#1E7B45` |
| error | `#B42318` |
| warning | `#B54708` |
| border | `#D9DDD8` |

## Colours, dark theme

None given: pages make one from the light colours.

## Fonts

Named by family, then the fallbacks. A page takes a face only from the bundled kit; a family the kit does not have uses its fallbacks.

- body: Inter, system-ui, sans-serif

## Spacing

| Token | Value |
| --- | --- |
| base | `8px` |

## Corner radius

| Token | Value |
| --- | --- |
| base | `10px` |
