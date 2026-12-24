# CommsHQ

CommsHQ sends email and texts to people who agreed to hear from you, and keeps the list, the forms, the automations and the store orders in one workspace. It is built with Stacks.

[Website](https://commshq.org) | [Documentation](https://commshq.org/docs) | [Issues](https://github.com/hqorgs/commshq/issues)

## Product areas

- Contacts, audiences, segments, consent history, imports and exports
- Email and SMS campaigns with templates, tests, scheduling and delivery results
- Automations after a signup, a purchase or an abandoned cart
- Signup forms for your own site
- Orders from Shopify and WooCommerce, and the revenue that followed an email
- Google Business and Yelp reviews, with alerts
- AI drafts, sponsors and earnings, billing and usage

Public pages, paid subscriptions, podcasts and split tests are [not here yet](docs/introduction.md).

## Development

CommsHQ requires Bun 1.3 or newer and uses only packages owned by the Stacks ecosystem.

```bash
bun install
./buddy migrate --auth
./buddy seed
./buddy dev
```

Set `COMMSHQ_OWNER_PASSWORD` in your local `.env` before seeding so the owner account and workspace are created. `./buddy migrate:fresh --seed` drops all tables and is only for a disposable development database.

Run the full local quality gate with:

```bash
./buddy lint
./buddy typecheck
./buddy test
./buddy generate:openapi
```

Database migrations are generated from models in `app/Models`:

```bash
./buddy generate:migrations
./buddy migrate
```

Never create or edit migrations by hand.

## Production

Production is attached to the shared `stacks` host and deployed through Buddy. Environment values must be encrypted before they are committed.

```bash
./buddy env:check --file .env.production --strict
./buddy deploy --dry-run --env production
./buddy cloud --diff
./buddy deploy --env production
```

## License

MIT
