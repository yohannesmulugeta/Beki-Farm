# Beki Farm ERP

A static, interactive demonstration of poultry outgrower management for Beki Farm employees. All records are fictional. Pricing and settlement rules are illustrative and require client approval.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the printed URL, including `/Beki-Farm/`. Production preview:

```sh
npm run build
npm run preview
```

## Quality checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

`lint` runs TypeScript's unused-symbol and strict type checks. Business tests use the built-in Node test runner with TypeScript stripping. No test framework or external services are required.

## Modules

| Module | Behavior |
| --- | --- |
| Overview | Compact operational totals, follow-up and collection queues, settlement and stock exception tables, expandable monthly totals, location counts, and activity log |
| Farmer Management | Register, edit, archive, search, status filters, sortable/paginated registry, CSV, profile tabs, fictional documents and agreements, training, A4 profile |
| Resource Distribution | Multiple resource lines, draft/confirm/cancel, store-level availability, atomic posting, stock checks, cycle creation, reversal ledger, A4 receipt |
| Farmer Monitoring | Visit records, editing, observations, officer assignment, cycle linking, follow-up dates, overdue alerts, readiness, A4 monitoring report |
| Chicken Collection | Cycle-linked partial receipts, delivered/accepted/rejected validation, accepted weight, computed average, draft/receive/cancel, A4 receipt |
| Inventory Management | Item registry, location balances, units, stock receipts, authorized signed adjustments, immutable movement history, low stock, CSV, A4 movement report |
| Farmer Settlement | One active settlement per collection, per-bird or per-kg prices, explicit deductions, approval stages, partial/full simulated payments, duplicate/overpayment checks, A4 statement |

Settings can reset this browser to the original samples. Reset has an explicit confirmation dialog. All primary tables support search, sorting, CSV, and pagination. Posted operational records are locked and corrected through controlled reversal.

## Architecture

- React 18, TypeScript, Vite, React Router HashRouter, Lucide icons, Zod validation.
- `src/domain.ts`: typed entities, derived stock and finance values, validation, transaction functions, sample records, versioned data-service boundary.
- `src/App.tsx`: application shell, reusable tables/forms/dialogs/documents, feature screens.
- `src/styles.css`: brand colors, responsive layouts, keyboard focus, A4 print styling.
- `src/domain.test.ts`: critical operational and persistence tests.
- `dataService` is the replacement point for a future backend. `transact` clones the full state and completes operational changes and stock movements together. Browser persistence is written before visible state changes.
- Units are never combined into an all-stock total. Rejected birds never increase stock. Monitoring estimates never change stock.
- The overview uses semantic tables and expandable monthly summaries, with values derived from current records. System fonts, flat controls, and compact registers provide a conventional ERP interface.

## Presentation walkthrough

1. Open Farmer Management and choose Almaz Kebede (`FRM-001`) to review the sample workflow.
2. Check the completed training and fictional agreement under Documents & agreement.
3. Review `DST-001`: 500 chicks and 600 kg starter feed, confirmed from Bishoftu Central Store.
4. Review monitoring and `COL-001`: 470 delivered, 460 accepted, 10 rejected, 920 kg accepted weight.
5. Open Inventory and verify mature birds and the linked collection movements.
6. Review `SET-001`: illustrative per-bird pricing, an explicitly entered deduction, and a fully simulated payment.
7. For a live new workflow, register or approve a farmer, confirm a chick distribution, record a visit, receive one or more partial collections, create/submit/approve a settlement, and record simulated partial or full payments.
8. Refresh to show persistence. Use Settings to reset the demonstration afterwards.

## Deployment

The application uses base `/Beki-Farm/` and hash navigation, so refreshing module URLs works on static hosting. The GitHub workflow installs from the lockfile, checks types and unused symbols, runs tests, builds, and deploys the Pages artifact.

Enable **Settings > Pages > Build and deployment > Source: GitHub Actions** in `yohannesmulugeta/Beki-Farm` if not already enabled. Then run the workflow or push to main.

Expected URL: https://yohannesmulugeta.github.io/Beki-Farm/

The expected URL is not evidence of a successful deployment. Confirm the workflow's deployment and open the live URL.

## Business assumptions and limitations

- Fictional sample data only. Farmers have no login. Employees access the demo directly.
- LocalStorage is browser-specific and is not shared, secured, or backed up. No production authentication or database exists.
- This is a single-session demo; concurrent tabs are not a supported multi-user environment.
- If existing storage is corrupt or has an unsupported schema, original data is retained and a clearly indicated temporary sample session opens. Explicit reset replaces it.
- Resource ownership, financing, fees, purchase prices, settlement approval roles, and deduction authorization remain unconfirmed.
- Distributed resources never automatically create farmer debt. Missing birds are not automatically mortality or financial loss.
- No sales, payroll, loans, manufacturing, purchasing, dispatch, farmer portal, daily production, or real payments.
- Paid settlements cannot be cancelled because no payment-reversal policy is approved.
- The initial interface is English. Dates use ISO records and Ethiopia-aware current dates; currency is ETB. Dictionaries can be extracted when a full Amharic translation is commissioned.
- The app uses a cleaned white-background derivative of the supplied logo. The original supplied image remains the source reference; this derivative is not a vector master.

## Production roadmap

Confirm requirements and commercial rules; select a backend; implement employee authentication and role-based authorization; move validation/posting into database transactions; add secure document storage, backups, audit permissions, concurrency controls, approved payment reversal rules, localization, acceptance tests, and production operations documentation.

## Interface refinement

Forms group related fields into named sections. Collection and monitoring forms start with the farmer and cycle. Dialog headers and action bars stay visible while scrolling. Numeric register columns align to the right; panels, borders, status labels, and spacing use consistent styling. This is an interface update with no authentication changes.
