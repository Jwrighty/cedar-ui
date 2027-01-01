---
"@jwrighty/cedar-react": patch
---

Table: `density` on `Table` now reaches its cells, including in nested tables. A `density` on a cell still overrides it. Tables already set to `compact` will get tighter rows. Cells no longer emit `data-density` unless they set it.
