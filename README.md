# PDF Remediation - Bare Bones

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173 and upload a PDF.

## What it does

- Renders PDF page to canvas via pdf.js
- Extracts text items (elements) from the page
- Overlays a blue box around each element
- Draws red arrows connecting element centers in pdf.js's natural reading order
- Shows numbered yellow badges at each element's center
- Side panel lists elements in order; click to highlight

## Toggles

- **Show elements** - blue boxes on/off
- **Show reading order** - lines + numbers on/off
- **Scale -/+** - zoom

## Notes

- "Reading order" here = the order pdf.js returns text items in `getTextContent()`. For tagged PDFs you'd want to walk the structure tree (`page.getStructTree()`) instead. Easy to swap in.
- No CSS framework, no styling polish - just inline styles to make boxes/lines visible.
