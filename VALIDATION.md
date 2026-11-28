# Validation record

Date: 28 November 2026 (Ethiopia)

## Automated checks

- Local dependency installation from the available package cache succeeded.
- TypeScript strict type check and unused-symbol checks passed.
- 15 business tests passed, 0 failed.
- Production Vite build passed.
- GitHub Actions run 46129845249 passed dependency installation, type checks, lint checks, all tests, production build, Pages configuration, artifact upload, and deployment for commit d4b171674785ac152a70ef3f5e25643b63aa67ff.

## Browser checks

Tested the production build locally and the public GitHub Pages deployment in Brave, including desktop and 390px mobile layouts.

- Registered a fictional QA farmer and verified persistence after refresh.
- Saved and confirmed a 200-chick issue; the available total changed from 10,500 to 10,300 birds.
- Created and received a partial collection of 100 birds: 95 accepted, 5 rejected, 190 kg. The record reached Received status.
- Created, submitted, and approved an illustrative settlement for that receipt. A 10,000 ETB simulated payment left 23,250 ETB outstanding from a 33,250 ETB payable.
- Recorded a monitoring visit for the QA farmer and verified readiness updates.
- Reviewed the branded monitoring report with source references and signature fields.
- Corrected mobile settlement-card overflow and checked that the document width stays within the viewport.
- Opened all seven public modules and refreshed the settlement route successfully.
- No errors were returned by the browser console check on the public deployment.
- Confirmed the sample dataset is independent of the local QA records on the public origin.

## Verification limits

CSV generation and download controls are implemented. The browser automation download receipt did not return, so a completed saved CSV file was not independently verified. The print action was invoked and the branded document was reviewed; final native print/PDF output was not captured. Physical printing was not performed.

## Scope

This is a browser-local demonstration, with fictional data and simulated payments. It has no production authentication, backend, shared storage, or real payment processing. Settlement prices, authorized deductions, financing, and ownership policies still require client confirmation. The cleaned logo derivative is used in the app, with separate smaller web and favicon assets.

## Operational interface redesign — 28 November 2026

Removed the illustrated hero, promotional slogans, decorative dashboard charts, avatar initials, external display fonts, gradients, and decorative shadows. Replaced the overview with a compact totals register, follow-up and collection tables, outstanding settlements, stock exceptions, recent receipts, and expandable monthly/location and activity summaries. Farmer links still open the profile, and existing transaction workflows are retained. Shared controls use flatter borders, tighter table rows, system typography, and stronger text contrast.

The user computer connection was lost during local validation. This revision is validated by the repository's quality-check and deployment workflow. A fresh desktop/mobile browser visual review could not be completed during this revision. Earlier browser results above describe the preceding interface and should not be treated as a visual review of this redesign.

## Form and visual refinement — 28 November 2026

- Strict type checking, unused-symbol checks, all 15 existing business tests, and the production build passed locally.
- Reviewed the production preview in Brave on desktop and at a 390 x 844 mobile viewport.
- Confirmed collection and monitoring forms place farmer/cycle fields first, group related fields, and preserve their saved values and dependent cycle choices.
- Verified the collection action bar remains visible while scrolling on desktop and mobile. At 390px, the page width stayed at 390px with no horizontal page overflow.
- Saved a fictional local collection draft containing 40 delivered birds, 38 accepted, 2 rejected, and 76 kg accepted weight; the record appeared with Draft status. No receiving confirmation was performed for this test.
- Reviewed the grouped farmer registration sections and the dashboard, including corrected alert wording, quieter borders, numeric alignment, and more readable text.
- No login, authentication, database, pricing, or stock-posting rules were added or changed.
