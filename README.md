# Qala · Real Estate Listings

Web Technologies 2 (Back End) · Assignment 2 · Variant 12<br>
Aidos Jambulatov · SE-2521 · Student ID 254615

Browse apartments, houses and offices in Kazakhstan, manage listings and estimate mortgage payments in KZT. Sale prices are total prices. Rent is monthly.

## Run locally

Use Node.js 24 and npm from the project root.

```sh
npm ci
npm test
npm start
```

Open [localhost:3000](http://localhost:3000). Use `npm run dev` for automatic restarts or set `PORT` to change the port. Express 5 and EJS are the runtime dependencies. Supertest is used only in tests.

## HTML pages

| Method | Path | Result |
|---|---|---|
| GET | / | Home and navigation |
| GET | /properties | Filtered property cards and pagination |
| GET | /properties/new | Empty form |
| POST | /properties | Create and redirect to details (303) |
| GET | /properties/:id | Details or 404 |
| GET | /properties/:id/edit | Prefilled form or 404 |
| POST | /properties/:id | Update and redirect to details (303) |
| POST | /properties/:id/delete | Confirm in browser, delete and redirect to list (303) |
| GET | /calculator | A1 calculator form, result or 400 |
| GET | /about | Author, group, ID and variant |

Redirects carry a short success message via the msg parameter. Invalid forms return 400 with field messages and submitted values. Missing records return 404.

## Read-only JSON API

| Method | Path | Result |
|---|---|---|
| GET | /api/properties | JSON array with the same filters and sorting options as the page |
| GET | /api/properties/:id | Property object or 404 with error and message |
| GET | /api/calculate | Input, result and calculatedAt or 400 with field details |

- [Filtered list](http://localhost:3000/properties?q=Astana&type=apartment&sort=price&order=desc) searches title and city without case sensitivity. Filter by type (apartment, house, office). An empty type selects all.
- [Paged API](http://localhost:3000/api/properties?sort=areaM2&order=asc&page=1&limit=3) accepts price or areaM2 and asc or desc. Unknown values return 400. HTML defaults to ascending price and six results per page. JSON returns all matching rows in storage order unless sorting or pagination is requested. Page starts at 1 and limit ranges from 1 to 100. Previous and Next preserve the filters.
- [Example calculation](http://localhost:3000/api/calculate?price=10000000&downPayment=20&annualRate=12&term=1) uses a percentage down payment, annual rate in percent and term in years. The A1 calculation module and its tests are unchanged. A2 GET requests do not append to A1 history.

## Architecture and business rule

`server.js` starts the listener. Tests import `app.js` directly. Parsers and static files come first. The custom logger registers a finish callback before routes run. Unmatched requests reach the 404 middleware. The final four-argument handler handles both forwarded errors and rejected Express 5 handlers. Unexpected errors log the stack on the server and return a generic message.

Routes select middleware and controllers. The same controllers serve HTML and JSON reads. Services validate list queries and enforce the rule below. The repository stores nine initial UUID records in `data/properties.json`. It queues writes within one process and replaces the file via a temporary file. Run only one writer per file. Tests use a temporary file through `PROPERTIES_FILE`. This is a local coursework demo with no sign-in.

**A house must have at least one room.** A studio apartment or open-plan office may have zero separate rooms. The service checks the combination of type and rooms on create and update. Changing a zero-room apartment to a house without adding a room returns 400 and leaves the stored record unchanged.

## Validation walkthrough

1. Open Add property, choose house and enter zero rooms. Complete all other fields and submit. Each field satisfies the individual schema rules.
2. The URL-encoded parser builds req.body. The logger attaches its finish listener. The properties router marks the form and runs validate(propertySchema). It normalizes the declared fields and stores them in req.validated.
3. The controller calls createProperty. The service rejects the combination and Express forwards the error. The error handler renders the form with status 400. The logger prints the final status. No write occurs.
4. To test a field error directly, submit price=0 via an HTTP client. The validator calls next(error) with all field errors. The controller and service are skipped.

## Screenshots

### Filtered properties
![Two apartments in Astana sorted by descending price](docs/screenshots/list.png)

### Form feedback
![House with zero rooms and preserved fields](docs/screenshots/errors.png)

### Details
![Property details](docs/screenshots/details.png)

### Missing page
![404 page](docs/screenshots/404.png)

### Escaping check
In a test copy, a listing was created with the title `<script>alert(1)</script>`. The browser displayed the literal text without running an alert. EJS escapes user values with `<%= %>`. Raw output is reserved for partial includes.

![Escaped title](docs/screenshots/escaping.png)
