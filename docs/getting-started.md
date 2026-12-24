---
title: Quick start
description: Run CommsHQ locally and learn the first end-to-end workflow.
---

# Quick start

## Requirements

- Bun 1.3 or newer
- SQLite for local development
- PostgreSQL and Redis for the production configuration

## Run locally

```bash
git clone https://github.com/hqorgs/commshq.git
cd commshq
bun install
./buddy migrate --auth
./buddy seed
./buddy dev
```

Set `COMMSHQ_OWNER_PASSWORD` to a password you choose in your local `.env` before running `./buddy seed`. You can also set `COMMSHQ_OWNER_EMAIL`; otherwise the owner seeder uses `chris@stacksjs.com`. Without the password, the owner seeder skips account and workspace creation outside production, so there is no owner account to sign in with. In production it fails instead of creating an account with an empty password.

The seeders also create sample records, so the dashboard has something to show.

`./buddy migrate:fresh --seed` drops every table. Use it only when you deliberately want to reset a disposable development database, not as the normal setup path for an existing checkout.

## Learn one complete flow

1. Sign in with the owner account you configured.
2. Follow the setup list on the command center: a sending domain, a sender, and the postal address in Settings.
3. Add yourself as a contact, or sign up through a form.
4. Write a campaign, preview it, and send yourself a test.
5. Send it, and watch the results on the campaign.
6. Turn on an automation that starts from a confirmed signup, and sign up again with another address.

## Validate a change

```bash
./buddy lint
./buddy typecheck
./buddy test
./buddy generate:openapi
```

Do not edit migrations by hand. Change a model, run `./buddy generate:migrations`, inspect the generated migration, and apply it with `./buddy migrate`.
