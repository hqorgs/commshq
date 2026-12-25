---
title: API
description: Work with a workspace over HTTPS.
---

# API

Requests need a signed-in user's bearer token and are answered from that user's active workspace. A viewer can read and gets `403` from anything that would change something.

## Main endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/workspace` | Counts, usage and what is running |
| `GET` | `/api/v1/workspace/analytics` | Growth, sending, consent and store revenue |
| `GET`, `POST` | `/api/v1/contacts` | List or add contacts |
| `PATCH`, `DELETE` | `/api/v1/contacts/{id}` | Change a contact, or erase it for good |
| `POST` | `/api/v1/contacts/import` | Import a CSV |
| `POST` | `/api/v1/contacts/export` | Download the contacts |
| `GET`, `POST` | `/api/v1/segments` | List or save segments |
| `POST` | `/api/v1/segments/preview` | Count who some rules match |
| `POST` | `/api/v1/campaigns/{id}/test` | Send yourself a copy |
| `POST` | `/api/v1/campaigns/{id}/dispatch` | Send or schedule |
| `POST` | `/api/v1/campaigns/{id}/pause` | Pause, with `cancel` and `retry` beside it |
| `POST` | `/api/v1/automations/{id}/publish` | Turn an automation on |
| `GET`, `POST` | `/api/v1/sender-domains` | List or add sending domains |
| `GET`, `POST` | `/api/v1/commerce/stores` | List or connect stores |
| `POST` | `/api/v1/ai/generate` | Ask for a draft |
| `POST` | `/api/v1/reputation-mentions/{id}/triage` | Record what was done about a review |

## Sending from a connected app

A connected app sends one transactional email with `POST /api/v1/send` and its send key as the bearer token. The framework's `commshq` mail driver makes this call for you.

Recipients the workspace must not write to are left out, and the answer lists them with the reason they were suppressed:

```json
{
  "id": "6f1c…",
  "from": "Acme <noreply@acme.com>",
  "authenticated": "domain",
  "status": "sent",
  "accepted": ["reader@example.com"],
  "suppressed": [
    { "address": "bounced@example.com", "reason": "bounce" },
    { "address": "angry@example.com", "reason": "complaint" }
  ]
}
```

`reason` is one of `bounce`, `complaint`, `unsubscribe`, `carrier`, `manual` or `legal`. When every address in `to` is suppressed, nothing is sent and the answer is `422` with the same list:

```json
{
  "error": "Every recipient in to is suppressed: they bounced, complained or unsubscribed",
  "suppressed": [{ "address": "bounced@example.com", "reason": "bounce" }]
}
```

Sends replayed with an idempotency key from before reasons were kept list addresses without a `reason`.

## Everything else

Many records have generated list and detail endpoints as well. The specification for the version you are running comes from:

```bash
./buddy generate:openapi
```
