# AccessProof — axe-core scan → client-ready WCAG 2.2 audit report

**Scan the page you are on, get the document you actually hand to a client.** AccessProof runs axe-core in the active tab and prints a dated A4/PDF report: a cover (standard, scope, date, score), a severity summary, and one finding per rule with the WCAG 2.2 criterion, the affected element and a paste-ready fix — plus a status column (open / fixed / accepted risk) that survives the next scan.

- **Try the demo, no install:** https://accessproof.ozfortune.site/demo.html
- **Free edition, no licence key:** https://senator54.gumroad.com/l/accessproof-free
- **Pro, $69 one-time (no subscription):** https://senator54.gumroad.com/l/accessproof
- **Report template (WCAG 2.2 audit report template):** https://accessproof.ozfortune.site/wcag-audit-report-template.html
- **Filled example report:** https://accessproof.ozfortune.site/accessibility-audit-report-example.html

## The problem it removes

Most accessibility tools stop at the red rows. The expensive part comes after: retyping results into a document, then re-deciding every quarter which findings were fixed, which were accepted as risk, and which regressed. AccessProof keeps that decision next to the finding and merges it on the next scan.

## What is in the report

1. Cover page — standard (WCAG 2.2 AA), scope (URL, date, viewport), overall score.
2. Severity summary — critical / serious / moderate / minor counts, with the criterion counts behind them.
3. Findings grouped **by rule**, not by DOM order — one row per rule with the WCAG criterion, impact, element count and an example selector.
4. Suggested fix text per rule, written to paste into a ticket.
5. Status column — open / fixed / accepted risk, with a free-text note, stored locally and merged by rule + element signature.
6. Limits section — states that automated testing catches roughly 30–40% of barriers and that the report is not a conformance certificate.

Export: A4 print/PDF, and CSV for a tracker.

## Install (no store listing needed)

AccessProof is a Manifest V3 extension. Any Chromium browser works (Chrome, Edge, Brave, Arc, Opera):

1. Download the latest `accessproof-0.1.2.zip` and unzip it to a folder you keep.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.
4. Open any page, click the AccessProof toolbar icon, then **Scan**.

Free mode works with no key: one project, one footer line. A paid key unlocks unlimited projects and removes the footer line.

## How it is built

- `lib/axe.min.js` — axe-core, bundled. No remote script is loaded and no remote code is evaluated.
- `lib/audit.js` — turns axe results into a project model, an aggregated issue list, a defensible score and a print-ready report document. No network calls, no dependencies.
- `lib/rules.js` — rule metadata: plain-language description, WCAG 2.2 criterion, fix guidance.
- `lib/report.css` — the A4 print stylesheet used for the PDF.
- The same model also runs on the website, which is how the demo page generates a report without installing anything.

## Privacy

Local-first by design. No server, no account, no upload: the scan runs in the tab and the report is generated on your machine. Scans, reports and status notes stay in browser storage. The only network request is the licence check when a paid key is entered, which sends the key and nothing else. Full text: https://accessproof.ozfortune.site/privacy.html

## Limits (stated in the report too)

Automated testing catches roughly 30–40% of accessibility barriers. AccessProof is not a conformance certificate and does not replace manual keyboard and screen-reader testing. It removes the retyping, not the judgement.

## Who it is for

Accessibility consultants, web agencies and freelancers who deliver audits and need the deliverable to look the same every time.

## Related

- WCAG 2.2 audit report template (free, browser-based): https://accessproof.ozfortune.site/wcag-audit-report-template.html
- Notes on turning axe-core output into a client-ready report: https://dev.to/senajang/turning-raw-axe-core-output-into-a-client-ready-wcag-22-report-4lgf
