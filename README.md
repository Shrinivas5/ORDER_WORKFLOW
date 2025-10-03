# Order Workflow (Angular)

One‑page Order Workflow screen with Trello‑like columns and rightward drag.

## Live Demo
🚀 **[View Live App](https://order-workflow-app.web.app)**

## What’s implemented
- Four status columns: `Open → WIP → Ready → Payment Due`.
- Drag and drop restricted to adjacent rightward moves (Open→WIP→Ready→Payment Due). Left/same/skip moves blocked.
- Order data loaded from JSON: `src/assets/orders.json` (read‑only; not persisted back).
- Local text search that filters by id/title, customer, vehicle, invoice, createdBy, status.
- UI-only “Sort” and “Filter” buttons as per assignment (no functionality required).
- Dynamic “Total Due” computed from the currently visible (filtered) cards.
- Responsive layout with grouped column boxes to match the sample UI.
- Clean, typed code using Angular 17 standalone components and Angular CDK Drag&Drop.

## Requirements to run
- Node.js 18+
- npm

## How to run
```bash
npm install
npm start
# open http://localhost:4200
```

## Code structure
```
src/
  app/
    app.component.*   # root component with board and drag/drop rules
  assets/
    orders.json       # dataset loaded on startup
  styles.css          # global styles and responsive rules
```

## Notes
- Drag changes only the item’s in-memory `status`; refreshing restores original JSON data.
- Vertical reordering within a column is disabled by design.
