# Operations

## Local setup

Use Node 24. Run npm ci, npm run build and npm start. A local instance defaults to 127.0.0.1 port 4174. A blank DATABASE_URL selects PGlite outside production. External PostgreSQL needs a dedicated database, UTF-8 encoding and a user able to create tables. Keep DATABASE_URL and mail credentials outside Git.

## Render with Neon

Use one free Render web service for both the app and API. The repository's render.yaml selects Docker, Singapore and the free plan. Supply the SSL connection string from a separate free Neon project as DATABASE_URL through the host's secret environment settings. Never put credentials in the blueprint. The production app reads RENDER_EXTERNAL_URL to match browser requests to the assigned HTTPS origin. For a custom domain, override PUBLIC_ORIGIN. Use TRUST_PROXY=1 only behind the hosting proxy.

The /ready check runs after initial database setup and avoids waking the database on every probe. Request /health to explicitly test database connectivity. Sign in after an idle period to check that the service resumes. A new database starts empty and does not transfer accounts from another deployment.

Check [Render free limits](https://render.com/docs/free) and [Neon quotas](https://neon.com/pricing). Inactive services can sleep. For practice without cloud usage limits, use the local setup.

## Railway

Use the repository Dockerfile for the application. Pair it with a PostgreSQL service using the private database URL reference. Set HOST to 0.0.0.0, PORT to 4174, TRUST_PROXY to 1 behind the Railway proxy, PUBLIC_ORIGIN to the exact HTTPS origin with no trailing slash, and route the generated HTTPS domain to 4174. Use /health for readiness. Avoid publishing a database port. Check the current plan and credit balance before deployment. Stop services before the allowance expires if needed. Do not enable paid overages without permission.

## Self-hosted option

Copy .env.example to .env outside version control. Supply DOMAIN, a URL-safe randomly generated database password, SMTP_URL and MAIL_FROM. Point the hostname at a Docker host with ports 80 and 443 available. Run `docker compose config --quiet`, then `docker compose up -d --build`. Caddy terminates HTTPS and proxies to the application. Only the proxy publishes ports. Configure backups for the database volume. The example Compose file expects SMTP credentials. Email is optional for a standalone app using offline codes.

## Recovery

Students use their avatar menu and companies use Recovery. Confirm the password and save the displayed single-use code privately. Generating a code replaces the previous one. Enter it in Forgot password to reset and invalidate existing sessions. Generate a new backup code after recovery. Without a saved code or configured mail provider there is no forgotten-password recovery.

With a verified sender, SMTP_URL, MAIL_FROM and PUBLIC_ORIGIN, the login dialog also offers reset links. Tokens expire in 15 minutes. The recovery flow uses a generic request response, stores token digests and invalidates sessions on success. Review [OWASP recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) before launch. Test with a controlled mailbox. Avoid logging reset links, passwords, user code or database URLs.

## Release checks

- Verify /health returns JSON over HTTPS. Smoke-test registration, authenticated practice and review in two browser profiles. Check that API errors are JSON.
- Use a test account for password recovery. Verify the old password and already-used code no longer work.
- Check logs for structured server errors, memory pressure, judge timeouts and repeated 429 responses. The process allows three concurrent judges, 35 runs per IP per minute and 15 authentication actions per IP per minute. Shared college networks may need per-user limits.
- Keep a database backup before schema changes. Test restore in an isolated database. Migration files run once in filename order. Add a new migration for changes. The runner supports simple semicolon-delimited SQL statements.
- Review employer verification, abuse controls, consent and retention before a wider rollout. Use disposable accounts for demonstrations. Update the old app and new schema together when rolling back.
