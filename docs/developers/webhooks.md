---
title: Webhooks
description: How messages from stores, carriers and payments are checked and processed.
---

# Webhooks

CommsHQ receives webhooks. It does not send any to your systems yet.

## Addresses

| Path | From |
| --- | --- |
| `POST /api/webhooks/{provider}/{endpointUuid}` | A connected store. The Commerce page shows the address |
| `POST /api/webhooks/twilio/inbound` | Twilio, for replies such as `STOP` |
| `POST /api/webhooks/twilio/status` | Twilio, for delivery reports |
| `POST /api/webhooks/stripe` | Stripe, for this workspace's own CommsHQ plan |

## What happens to one

1. The signature is checked against the exact bytes that arrived.
2. The provider's event id is looked up. One that was seen before is accepted and not processed again.
3. The event is stored and queued, and the provider gets its answer at once.
4. An event that fails is tried again by a scheduled job.

## Answers from a store's address

| Status | Meaning |
| --- | --- |
| `202` | Accepted, or accepted before |
| `400` | The body could not be read |
| `401` | The signature is wrong |
| `404` | No active endpoint at this address |
| `413` | Larger than 1 MB |
| `422` | The provider's event id is missing |
