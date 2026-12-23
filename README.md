# Inventory Flow

A lightweight, dependency-free warehouse inventory prototype. It helps demonstrate inventory control, stock receipts and issues, reorder monitoring and transaction traceability.

## Run locally

Download or clone this repository and open `index.html` in a modern browser. Alternatively, serve the folder using `python3 -m http.server 8000` and visit http://localhost:8000.

## Features

- Create SKUs with opening stock and reorder points.
- Record inbound receipts and outbound issues; prevent negative stock.
- Monitor stock units, active SKUs, reorder alerts and movement counts.
- Search inventory and export stock and movement registers as CSV.
- Store data locally in the browser.

## Example workflow

Add SKU BOX-001 with 100 units and a reorder point of 20. Record an outbound issue of 85 units. The resulting 15 units should trigger a reorder alert. Record an inbound receipt of 50 units to restore the stock balance to 65.

## Tests

With Node.js 18 or later installed, run:

```sh
node --test inventory.test.js
```

## Limitations

This is a single-user learning prototype, not a production WMS. It does not include authentication, backend storage, multi-user locking, barcode integration, or CSV import. Clearing browser data removes records. Export data for backup; restoring it currently requires manual entry.

## Contributing

Issues and improvements are welcome. Proposed enhancements include location-level balances, cycle counts, and a persistent database. Include tests for inventory calculation changes.

## License

MIT. This initial project was developed with AI assistance.
