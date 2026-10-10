# SkyLog

A digital flight logbook for pilots: log flights, see stats and local weather, and export your logbook to PDF.

## Features

- **Log and plan flights.** Record flights you've flown, or add future ones. A flight counts as _upcoming_ until its departure time passes, and upcoming flights stay out of your hours and stats.
- **Pilot logbook fields.** Aircraft registration; your role (PIC, co-pilot, dual, instructor) with the other pilot's name; night and instrument time (entered as `1:30` or `1.5`); cross-country; day and night landings.
- **Dashboard.** Flight hours, completed flights, top destination and top aircraft; a monthly flight-hours chart for the last 12 months; the next upcoming flights with a countdown; and logbook totals by role, night, instrument, cross-country and landings.
- **Flight log.** Search by airport, aircraft, registration, crew name or notes, filter by status (completed/upcoming) and time period, with pagination.
- **Log again.** Copy an existing flight into a new entry for routes you fly often.
- **Currency.** Passenger and night recency worked out from your logged landings (3 in the last 90 days, overall and per aircraft type) with a "current until" date, plus expiry tracking for your licences, medicals and ratings. The dashboard warns when a document has expired or expires within 30 days, or when passenger currency lapses or runs out within 14 days. The rules follow the common ICAO baseline; check your own authority's requirements.
- **Exports.** A formatted PDF logbook (summary, totals, upcoming flights, signature line, page numbers) and a CSV for spreadsheets. Both export whatever the current filters show.
- **Profile.** Profile photo, password change, account deletion.
- **Weather.** Current conditions at your location (requires a WeatherAPI.com key on the backend).

## Tech stack

| Layer    | Tech                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------- |
| Frontend | React 18, Vite, React Router 6, Axios, react-icons, jsPDF + jspdf-autotable                       |
| Design   | Custom dark theme in plain CSS, design tokens in `frontend/src/index.css`, Inter + JetBrains Mono |
| Backend  | Node.js, Express 4, Mongoose 8                                                                    |
| Database | MongoDB (MongoDB Atlas in production)                                                             |
| Auth     | JWT in an httpOnly cookie, bcryptjs password hashing                                              |
| Security | zod request validation, helmet, express-rate-limit, CORS allow-list                               |
| External | WeatherAPI.com (called through the backend)                                                       |
| Tooling  | ESLint 9, Prettier, nodemon                                                                       |

## Stack history: what changed and why

SkyLog started as a first project. It worked locally but couldn't be deployed safely, so the stack was reworked in October 2026.

| Area             | Original                                                                                                                   | Now                                                                                                                                                           | Why it changed                                                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend build   | Create React App (`react-scripts` 3, needed `--openssl-legacy-provider`)                                                   | Vite                                                                                                                                                          | CRA is deprecated and unmaintained; the old version needed an OpenSSL workaround to start on modern Node. Vite is fast and has first-class env variable support.                |
| API URL          | `http://localhost:5000` hardcoded in 5 files                                                                               | One Axios client reading `VITE_API_URL`                                                                                                                       | The app could only ever talk to a local server, so it couldn't be deployed.                                                                                                     |
| Auth             | Passport (local) + express-session (in-memory store); "logged in" meant a user object in `localStorage`                    | JWT in an httpOnly cookie, `/api/auth/me`                                                                                                                     | The in-memory session store isn't for production (leaks memory, loses sessions on restart). The `localStorage` check could be faked, and the API never checked who was calling. |
| Authorization    | None: routes took a user/flight id from the URL                                                                            | Every route requires login and is scoped to the logged-in user                                                                                                | Anyone could read, edit or delete any user's flights or account.                                                                                                                |
| Password hashing | Both `bcrypt` and `bcryptjs`, with a broken pre-save hook                                                                  | `bcryptjs` only, hashed once in the model                                                                                                                     | Changing a password or saving a profile picture double-hashed the password and locked the user out. One library also avoids native builds on hosts.                             |
| Validation       | None; `req.body` went straight into MongoDB                                                                                | zod schemas on every write                                                                                                                                    | Bad or malicious input reached the database.                                                                                                                                    |
| Weather API      | Called from the browser with the API key in the frontend code                                                              | Proxied through `/api/weather`; key in backend env                                                                                                            | The key shipped to every visitor's browser.                                                                                                                                     |
| Config           | Values scattered in code; no example env files                                                                             | `.env.example` files; backend refuses to start without required vars                                                                                          | Made it clear what a deployment needs and failed loudly when it was missing.                                                                                                    |
| Hardening        | `cors()` open to every origin; no headers or rate limits                                                                   | CORS allow-list, helmet, rate-limited login/register                                                                                                          | Basic protection once the API is on the public internet.                                                                                                                        |
| Error handling   | try/catch in every route; raw errors sent to clients                                                                       | Central error handler, generic 500s in production                                                                                                             | Less repetition and no internal details leaked.                                                                                                                                 |
| UI libraries     | MUI, Emotion, Chart.js, html2canvas, Font Awesome (CDN + npm), react-icons                                                 | react-icons only; PDF libs loaded on demand                                                                                                                   | Most were installed but unused; the main bundle went from 675 kB to about 250 kB.                                                                                               |
| Design           | Started dark, then drifted into a mix of light pages, bright blue/green/yellow buttons and per-page colors; logo was a PNG | One dark "night flight" theme with shared tokens (colors, buttons, cards, forms), a sidebar app shell, an SVG logo, and layouts that work down to phone width | A consistent look across pages, easier-to-read flight data (monospace times and airport codes), and a layout that works on mobile.                                              |
| Middleware       | `body-parser`                                                                                                              | `express.json()`                                                                                                                                              | Built into Express.                                                                                                                                                             |
| Code quality     | No linting or formatting                                                                                                   | ESLint + Prettier for the whole repo                                                                                                                          | Consistent style and catches mistakes early.                                                                                                                                    |
| Version control  | No repo (frontend had CRA's auto-created repo)                                                                             | Single git repo, `.env` files ignored                                                                                                                         | Safe history and no secrets committed.                                                                                                                                          |

## Run locally

Requires Node 18+ and a MongoDB connection string (e.g. a free MongoDB Atlas cluster).

```bash
# API: http://localhost:5000
cd backend
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm install
npm run dev

# Web app: http://localhost:5173
cd frontend
cp .env.example .env
npm install
npm run dev
```

Linting and formatting run from the repo root:

```bash
npm install
npm run lint          # or lint:fix
npm run format        # or format:check
```

### Flights logged before the logbook fields existed

Older flights have no role, landings or night/instrument time. They show "—" in the app and their hours are reported as "role not recorded" instead of being guessed. Editing a flight lets you fill the fields in.

To fill them in bulk instead (every old flight becomes PIC with one day landing, and only missing fields are set):

```bash
cd backend
npm run migrate:logbook            # dry run: shows what would change
npm run migrate:logbook -- --apply # writes the defaults
```

## Deploy

| Part              | Suggested host   | Settings                                                                                                                                   |
| ----------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Database          | MongoDB Atlas    | Allow access from your API host                                                                                                            |
| API (`backend/`)  | Render / Railway | Start command `npm start`. Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL), `WEATHER_API_KEY`, `NODE_ENV=production` |
| Web (`frontend/`) | Vercel / Netlify | Build `npm run build`, output `dist`. Env var: `VITE_API_URL=https://<your-api>/api`                                                       |

`vercel.json` and `public/_redirects` make deep links such as `/dashboard` work on Vercel and Netlify.

## API

All routes except register, login and logout require the auth cookie and only act on the logged-in user's data.

| Method       | Path                                                          | Purpose                                 |
| ------------ | ------------------------------------------------------------- | --------------------------------------- |
| POST         | `/api/auth/register` · `/api/auth/login` · `/api/auth/logout` | Account                                 |
| GET          | `/api/auth/me`                                                | Current user                            |
| GET / POST   | `/api/flights`                                                | List / create flight logs               |
| PUT / DELETE | `/api/flights/:id`                                            | Update / delete a flight log            |
| PUT          | `/api/users/me/profile-picture` · `/api/users/me/password`    | Profile                                 |
| POST         | `/api/users/me/documents`                                     | Add a licence / medical / rating        |
| PUT / DELETE | `/api/users/me/documents/:docId`                              | Update / remove a document              |
| DELETE       | `/api/users/me`                                               | Delete account and its flight logs      |
| GET          | `/api/weather?lat=&lon=`                                      | Current weather (key stays server-side) |
