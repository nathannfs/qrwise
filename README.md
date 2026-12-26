# qrwise

A QR code you print once and can point somewhere else later. A restaurant puts the code on the table, the menu moves to another address, the owner edits one field and nothing gets reprinted. Every scan is counted.

**Live demo: [qr.nathannfs.com](https://qr.nathannfs.com)** (in Portuguese). On the sign-in page, "Entrar como visitante" opens a shared account with sample codes and scans, no sign-up.

![Scans by day, device and country](docs/scans-desktop.png)

The interesting part is what goes wrong around such a simple idea: a counter that inflates itself, a scan lost because the server went to sleep, a plan limit that two clicks at the same time can pass, and a public link that strangers could use to disguise an address.

## How a scan works

```mermaid
flowchart LR
    A[Phone reads the code] --> B["GET /r/{id}"]
    B --> C{Code exists and the<br/>address is http or https?}
    C -- no --> D[404]
    C -- yes --> E[Redirect right away]
    E --> F[Record the scan<br/>after the response]
```

The printed code carries `/r/{id}` and never the final address. That is what lets the destination change after printing.

## Decisions worth reading

**The scan is recorded after the response.** The person is standing there with the phone up, so the redirect does not wait for the insert. A loose promise would not do: on serverless the function can be frozen before the row is written. Next's `after` keeps it alive until then. See [`src/app/r/[id]/route.ts`](src/app/r/%5Bid%5D/route.ts).

**Unique visitors without storing the IP.** A bare SHA-256 of an IPv4 address can be reversed by trying all four billion of them. Here it is an HMAC with a secret key, and the code id goes in too, so nobody can follow one visitor from code to code. See [`src/lib/scan.ts`](src/lib/scan.ts).

**The plan limit holds under simultaneous requests.** Counting the codes and then inserting lets two requests both see four and both create the fifth. Creating a code locks the owner's row first, so they take turns. One of the tests fires twelve requests at once and expects exactly five codes.

**Server actions are public endpoints.** Whatever the form sends can be replaced by hand. The input is parsed down to a name and an http(s) address, so nobody can slip in another owner or a `javascript:` link. See [`src/lib/qr-input.ts`](src/lib/qr-input.ts).

**A day is a day in Brazil.** A scan at 10:30 pm in São Paulo is already tomorrow in UTC. The chart groups by local day, and days with no scan show up as zero instead of disappearing.

**The demo does not hide links.** Anyone can create a code there, so the demo shows where the code leads and asks for a click before leaving. Outside demo mode the redirect is direct. The shared account cannot be renamed, and its password cannot be changed.

## Bugs that shaped it

The first version used Firebase. Moving it to Postgres exposed problems that were easy to miss before:

- Drawing the image of a code also counted a scan, so owners inflated their own numbers by opening the dashboard.
- The data functions received the user id from the browser. Now it comes from the session, on the server.
- The list ran one query per code. It became a single query with the totals.

## Run it

You need Node 22, pnpm and Docker.

```sh
pnpm install
cp .env.example .env      # fill in BETTER_AUTH_SECRET
docker compose up -d
pnpm db:migrate
pnpm dev                  # http://localhost:3000
```

For the visitor account, set `DEMO_MODE=true`, `DEMO_EMAIL` and `DEMO_PASSWORD` in `.env` and run `pnpm db:seed`.

```sh
pnpm test                 # rules, database, redirect and demo account
pnpm typecheck
pnpm lint
```

The tests use the same Postgres and **erase its data**. To keep yours, point `TEST_DATABASE_URL` at another database.

## Stack

Next.js 15 (App Router), React 19, PostgreSQL with Drizzle, Better Auth, Tailwind, Vitest and Biome.

| Folder | What is there |
|---|---|
| `src/api` | database schema, sessions and the rules for codes and scans |
| `src/lib` | input checks, visitor hash, periods and the server actions |
| `src/app` | pages, the redirect and the image of the code |
| `test` | tests, most of them against a real Postgres |

## What is not here

There is no billing. The Free and Pro plans exist only to exercise the limit, and nobody can change plan from the screen.

## License

[MIT](LICENSE).
