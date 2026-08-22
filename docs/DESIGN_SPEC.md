# Visual design specification

Accepted concept: `design/footprint-primary-screen.png`

## Copy lock

Above the fold: “Footprint”, “How estimates work”, “See what a product costs the planet.”, the supplied explanatory sentence, “Photo”, “Text”, the dropzone copy, text placeholder, clarification question/options, “Estimate footprint”, result product/confidence, metric labels/values, metaphor/comparisons, mitigation, provenance/privacy notes, “Share snapshot”, and “Start over”.

## System

- Background: true chalk white `#fcfdf9`, never cream.
- Text: deep ink `#10231b`; primary moss `#184f2c`; rust `#bb491c`; lake `#245a6a`; celery data surface `#eef3e8`; rule `#d7ddd4`.
- Display: humanist editorial serif. UI: clean sans serif with deliberate 14-16 px control typography.
- Container: one split workspace with thin rules and limited panel framing; no bento grid.
- Radii: 14 px input/result frames, 10 px controls, circular equivalent icons.
- Icons: Lucide outline, 1.75-2 px stroke, 18-24 px controls, 26-32 px data marks.
- Motion: short opacity/translate result reveal and gauge needle; disabled under `prefers-reduced-motion`.

## Component inventory

App shell, quiet header, mode switch, dropzone, debounced combobox, clarification selector, submit control, result header, metric rail, gauge, comparison list, mitigation band, provenance notes, share action, reset action, and error/offline notices.

## Responsive continuation

At desktop the input occupies roughly 40% and results 60%. Below 1024 px the workspace stacks. Metric rail becomes three equal columns until 640 px, then a vertical list. Comparisons remain readable without horizontal scroll. Tap targets are at least 44 px.
