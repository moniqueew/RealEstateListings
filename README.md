# Real Estate Listings — Mortgage Calculator

Assignment 1
Variant 12
Web Technologies 2 (Back End)
This application calculates an annuity mortgage payment and saves successful calculations in a JSON history file. It displays a warning when the down payment is below 20%.

## Run locally

Requires Node.js 24 and npm.

```bash
npm install
npm test
npm start
```

Open `http://localhost:3000/` in your browser. The `PORT` environment variable overrides the default port of `3000`. Use `npm run dev` to restart the server automatically after code changes.

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/` | Opens the mortgage form |
| GET | `/style.css` | Loads the page styles |
| POST | `/calculate` | Calculates the mortgage and returns HTML |
| GET | `/api/calculate` | Calculates the mortgage and returns JSON |
| GET | `/api/history` | Returns recent calculations as JSON |
| DELETE | `/api/history` | Clears the history and returns `204` |
| GET | `/history` | Displays the last 10 calculations |
| GET | `/about` | Displays the assignment and student information |

The form and calculation API use the fields `price`, `downPayment`, `annualRate` and `term`. The history API accepts a `limit` from 1 to 100, with a default of 20.

## Decisions

I used the built-in Node.js HTTP module to implement routing and read incoming requests. The mortgage calculator is a pure function, so its formula can be tested independently. Both calculation routes use the same server-side validation. History is stored in `data/history.json`, and a promise queue prevents simultaneous writes from overwriting each other.

## Screenshots
[View application screenshots](./screenshots.pdf)