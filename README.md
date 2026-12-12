# Erase

[Try the Erase web demo](https://iaymaan.github.io/erase-optout/)

Erase is an open-source, local-first workbench for **finding verified data-broker privacy routes, reviewing one request at a time, and tracking each action yourself**. It does not make requests on your behalf. A broker receipt or response is not proof that your data has been removed.

## First-release boundaries

This release offers a **review-first** workflow, not mass sending. It curates verified official routes and keeps labels and follow-up dates locally. It does not search broker records for a person, handle verification, claim deletions, or promise full coverage in any region. The GitHub Pages demo does not send requests. Test with invented examples only, never personal records.

The Python CLI and its local SQLite database are separate from the static tracker. Run `python -m erase serve` from the checkout to use the local server. For CLI options, run `python -m erase --help`. Browser storage does not synchronize into SQLite automatically; exchange it explicitly with `python -m erase import tracker.json` or `python -m erase export tracker.json`.

## Tracking privacy check

The browser page reads the GPC signal locally and links to official browser settings. This signal is not blocking software; Erase neither enables it nor blocks trackers across sites.

## Tech-company and caller ID privacy directory

Tech platforms and their services appear in a separate section. Caller ID services have their own section: public-number unlisting, account closure guidance, and personal-data deletion are different actions. Erase never asks for your phone number. These are verified company privacy resources, not data-broker labels. Search matches names in English and common Arabic aliases. The site does not search the open web or the companies’ records. Account exports, training opt-outs and account deletion are not interchangeable.

## U.S. broker privacy routes

The U.S. directory includes Collective Data Solutions, Inmar Brand Solutions, and Throtle. The entries distinguish deletion from opting out of sale or advertising and note where eligibility depends on state, service, or device. Links go to official instructions or forms; no request is sent by Erase.

## UAE privacy routes and follow-up queue

Choose **United Arab Emirates** in the region filter (or run `python -m erase list --region AE`) to see guides documented for customers in the UAE. Coverage includes delivery and mobility services, marketplaces, and telecom. These are company privacy guides, not data broker records; opening one does not submit a request or establish eligibility.

In **My tracker**, **Due only** shows unfinished records whose follow-up date is today or earlier, oldest date first. It combines with the status filter and updates when you change a date. It does not contact providers or send reminders by itself.

## What's new in v0.2

- `python -m erase check-links --broker epsilon` explicitly checks public HTTP status without sharing personal information or following redirects. A redirect, block, or timeout is **not** verification; review those manually. No scheduled traffic is sent by this release.
- When you record a request as `submitted-by-user`, Erase suggests a follow-up by adding a date 90 days out if you did not already choose one. `python -m erase recheck` lists dates that are due. You can override or clear a date; Erase does not resend anything.
- The unverified routes and generic form autofill from the separate prototype are intentionally not shipped. Only documented sources are included in the active catalog.

## CLI quick start

From this checkout, run `python -m erase list --region US` (Python 3.10+). Use `python -m erase run --broker epsilon` to review, and add `--save` to record the plan after review. No command sends a request. The CLI uses local SQLite and never asks for identity documents or stores personal identifiers. Use `python -m erase status`, `python -m erase update 1 submitted-by-user --followup 2027-01-01`, or `python -m erase report report.html`. Only mark submitted after you submit it yourself. The tracker can export a file; protect it if you share it.

Use `python -m erase draft apollo deletion --jurisdiction gdpr` for a draft with placeholders. Read the applicable official guidance ([GDPR Articles 17 and 21](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/), [California privacy rights](https://privacy.ca.gov/california-privacy-rights/rights-under-the-california-consumer-privacy-act/)); a template does not establish eligibility.

## Use the web interface

Open `index.html` in a current browser, or serve the project folder locally from a terminal with `python -m http.server 8080 --bind 127.0.0.1` and open `http://127.0.0.1:8080/`. Use a separate local port if one is already in use. The static interface can also run on GitHub Pages; the project has no production JavaScript dependencies, remote fonts, analytics, or frontend build step.

1. Pick a trustworthy directory entry and an action. Deletion, sale or sharing opt-out, and listing suppression are **not interchangeable**.
2. Read the linked source and current recipient. Check the review box to activate the link to the official portal. You complete that portal personally. Optional request drafts contain no personal details and are never posted or emailed from Erase.
3. Add actions to the tracker and change their status yourself to reflect what happened. A lookup-only state registry is informational and does not appear as a filed request.
4. Set a follow-up date if useful. Export an optional calendar file with generic event labels; it deliberately does not identify brokers. Export your tracker JSON if you want a portable backup.

The Arabic and English UI share the same data. Use the language button in the top bar at any time.

## Privacy and limits

- The app does not collect identity documents, names, addresses or other identifying information. It records provider ID, goal, workflow label and dates in browser storage. Users may create a copy by explicit export.
- Web storage is not encrypted by Erase. Other code with script access to the same browser origin may be able to access it. Prefer a local copy or a dedicated origin on a trusted device, and export and clear the tracker before leaving a shared device. A hosting provider may see standard connection metadata.
- One-click exports do not upload anything. If you share the tracker JSON or import reminders into a syncing calendar, you are sharing with that recipient or provider.
- The directory primarily covers documented U.S. workflows, alongside selected international routes. It is **not a global or exhaustive catalogue**, cannot determine where personal data is held, and does not establish legal eligibility. Check the date and the current instructions before sharing anything.
- Erase does not bypass CAPTCHAs, sign in as someone else, act as an authorized agent, or automatically send requests or handle verification. Never paste private information into GitHub issues or example files.

## Work with the static interface

- `index.html`, `styles.css`, `app.js`: review, directory, and tracker.
- `core.js`: catalogue filtering, input validation, tracker serialization, request drafts and calendar files.
- `brokers.js`: curated provider entries and sources in plain browser-compatible JavaScript. A link check date is not confirmation of successful deletion or legal eligibility.
- `node --test core.test.cjs`: validation/security boundaries and core workflow tests.
- Optional DOM smoke tests: `npm install`, then `node --test *.test.cjs` (Node.js 22+). These load the real HTML entry and exercise review, links, tracker, storage, and language; they do not send requests.
- In the browser, use the local Request A/B/C slots to keep separate statuses and dates for the same provider and action. Slots are fixed labels, not personal identifiers. Existing records are treated as Request A. Nothing is sent when you change a slot.
- Single-slot backups remain `erase/tracker-1` and are compatible with the CLI. A backup containing Request B or C uses `erase/tracker-2` and must be imported in the browser; the CLI rejects it without changing records. Imports merge by provider, action and slot without replacing existing records. Calendar exports still contain generic reminders without provider or slot names.

## Propose a directory entry

Include an official source for each broker, current route URL, exact action types, limitations and the date checked in UTC. If no route can be verified, omit it rather than guessing. Only add routes where the owner can act personally; use concise Arabic and English descriptions where possible. Do not include real records or contact information about an applicant in a contribution.

## Licence

MIT. See `LICENSE`.

---

**بالعربي:** Erase يجيب لك روابط جهات الخصوصية اللي تم التحقق منها، ويشرح الفرق بين طلب الحذف وإيقاف البيع وإخفاء الإدراج. تراجع الطلب وتفتحه بنفسك في الموقع الرسمي. سجل المتابعة محلي وتقدر تصدّره متى احتجت، والأداة ما ترسلش بياناتك لأي جهة.

### Checking what a provider holds

The browser front page links to two official, manual data-access workflows (ZoomInfo and People Data Labs). Erase does not run a scan, check for matches, collect identifiers or submit forms. Separately, the catalog can show privacy routes, and the local tracker can record planned actions. If a company is missing, suggest only the company name or its public privacy link, never a personal record.
