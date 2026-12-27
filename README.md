# Arbeitszeit

Simple time tracking as an installable web app (German UI): start, pause, stop, edit entries, totals per week and month.

**App:** https://clemens-e.github.io/arbeitszeit/

On iPhone: open the link in Safari, tap **Teilen**, then **Zum Home-Bildschirm**.

All entries stay on the device. Use "Sicherung speichern" for backups.

> [!WARNING]
> This app was written entirely by AI (Claude). I have not reviewed the code. Use at your own risk.

## Development

No build step. Run the tests with `node test.mjs`. Increase `VERSION` in `sw.js` with every release, otherwise installed apps keep the old version.
