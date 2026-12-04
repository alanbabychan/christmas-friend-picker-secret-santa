# Secret Santa

**One box. One friend. A little Christmas magic**

A Secret Santa picker built with **Next.js**, **React**, and **Node.js**. Create a draw, share private participant links, and let each person reveal their friend by opening one available gift box.

## Features

- Create and manage saved draws from a personal dashboard.
- Rename saved draws while keeping their participant links and picks.
- Give each participant a private link; participants do not need an account.
- Prevent repeat picks and self-picks while keeping opened boxes unavailable to others.
- Reveal each match with a cinematic gift opening, golden particles, confetti, and a personalized Secret Santa card; completed reveals remain available after refresh.
- Switch between dark and light themes; the selected theme is remembered in the browser.
- Read the homepage FAQ, where opening one answer closes the previously opened answer.

## Run locally

1. Install Node.js (version 20.9 or newer).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` and set `DATABASE_URL` to your Supabase PostgreSQL connection URI. Use the pooler connection string from the Supabase dashboard.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) for the home page.
6. Open [http://localhost:3000/register](http://localhost:3000/register) to create an account, or [http://localhost:3000/signin](http://localhost:3000/signin) to sign in.

Guest sessions use `AUTH_SECRET` when configured. In local development, the app creates an ignored `.auth-secret` file if needed. Production requires a stable, random `AUTH_SECRET` of at least 32 characters.

For production, run `npm run build` and then `npm start`.

## Tests

Run the project tests with:

```bash
npm test
```

## Guest draws

Create a guest account with a unique username and password. Passwords are stored as salted scrypt hashes in Supabase's `guest_users` table, never as plain text. Remember the password: there is no password reset.

Create a draw with 2–100 unique names. Each participant receives a private link to choose one available gift box; a box can be opened only once. The picker cannot choose themselves or make the final selection impossible. Draw owners can rename saved draws, retrieve participant links, and check who has picked from their dashboard.

Guest accounts and draws are stored in Supabase. Production rate-limits account attempts and draw creation.

## Supabase persistence

The app requires Supabase PostgreSQL in every environment; it has no JSON-file storage fallback. Set `DATABASE_URL` in `.env.local` for local development and in your hosting provider's environment settings for deployment.

Before using a new Supabase project, run this schema in the Supabase SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS guest_users (
  id text PRIMARY KEY,
  username text NOT NULL,
  username_key text NOT NULL UNIQUE,
  password_salt text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS guest_draws (
  id text PRIMARY KEY,
  owner_id text,
  created_at timestamptz NOT NULL,
  draw_data jsonb NOT NULL
);

CREATE INDEX IF NOT EXISTS guest_draws_owner_created_at_idx
  ON guest_draws (owner_id, created_at DESC);
```

The configured Supabase project already has this schema. The CA certificate at `certs/prod-ca-2021.crt` is used to verify encrypted database connections and must be included in deployments.

### Vercel

Add `DATABASE_URL` and a stable, random `AUTH_SECRET` of at least 32 characters to the Vercel project's environment variables. Set them for each environment you deploy (Production, and Preview if used). Keep `.env.local` private and do not commit it.

## Contributions and credits

Contributions are welcome. Open an issue with ideas or bug reports, or submit a pull request with an improvement. Visit the [GitHub repository](https://github.com/alanbabychan/christmas-friend-picker-secret-santa).


## Project structure

| Path | Purpose |
| --- | --- |
| `app/signin/` | Account sign-in |
| `app/register/` | Account registration |
| `app/dashboard/` | Saved draws, rename controls, and participant links |
| `app/guest/pick/` | Participant gift-box picking |
| `app/api/guest/` | Guest account, draw, and participant APIs |
| `app/page.js` | Homepage, how-it-works steps, FAQ, and community sections |
| `app/components/` | Shared site header, footer, theme controls, and account forms |
| `lib/auth.js` | Signed guest sessions |
| `lib/client-auth.js` | Browser storage key for the signed-in username |
| `lib/database.js` | Supabase PostgreSQL connection and TLS verification |
| `lib/guest-users.js` | Guest account persistence and password hashing |
| `lib/guest-data.js` | Guest draw persistence and owner link lists |
| `lib/gift-boxes.js` | Safe gift-box choice validation |
| `certs/prod-ca-2021.crt` | Supabase PostgreSQL root CA certificate |
| `package.json` | Next.js scripts and dependencies |
