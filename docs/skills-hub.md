# Unified Skills Hub

The Skills Hub is a searchable directory of 300 installed skill catalogue entries captured when this feature was prepared.

## Use
1. Open **Skills Hub** from the main navigation.
2. Search by skill name, category, source, or summary.
3. Choose a category chip to narrow the list.
4. Select a skill card to read its description and source family.

## Categories
- Video & Story
- Image & Design
- Audio & Voice
- Coding & GitHub
- Automation
- Documents & Research
- Other Tools

## Capability boundary
The catalogue is discovery metadata, not a bundle of executable plugins. It does not copy proprietary skill instructions or plugin code into this repository. A card is marked catalogue-only because a website listing does not establish that the external app is connected, authorized, or callable from this website.

To execute an external provider from the website, implement a dedicated server-side adapter with documented provider authorization, input validation, safe secret storage, and tests. Keep credentials out of browser code, repository files, and local storage. Never display a provider as ready until a real readiness check confirms it.

## Refresh
The source catalogue is generated from the installed Skills inventory. To refresh it, update `src/skills/skillCatalog.js` with current metadata and keep every entry's `status` as `catalogue-only` unless an actual supported integration has been verified. Summaries should be short and must not include private credentials or proprietary full skill instructions.

## Verification
Run `npm test` and `npm run build`.
