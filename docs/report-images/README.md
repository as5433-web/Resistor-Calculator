# Report schematic captures

Captured December 17, 2026 from https://resistor-calculator-nu.vercel.app/ in a
hidden automated Edge browser, separate from the user's earlier manual checks.
The JSON files record the capture timestamps, viewport, POST payload, status
and full actual calculation response.

- Laptop: 1440 by 1100, full-page screenshot.
- Phone-size emulation: 400 by 704. Two screenshots show the left and right
  scroll positions of the same diagram. Neither is a physical-phone test.
- Both calculations: target 1500 ohms, enabled values [1000], maximum three,
  error allowance zero; HTTP 200, exact resistance 1500, count three, error zero.

These PNGs are embedded in the PDF. They do not alter the circuit data or remove
the phone diagram's horizontal scrolling. The capture script uses Playwright
from the Codex runtime. The PDF builder uses ReportLab and the bundled Python.
