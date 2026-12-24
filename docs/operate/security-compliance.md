---
title: Security and compliance
description: How data is kept apart, protected and recorded.
---

# Security and compliance

## Workspaces

Every request needs a signed-in user and an active workspace, and only reads and changes that workspace. An id from another workspace is answered as if it did not exist.

## Roles

| Role | Can |
| --- | --- |
| Viewer | Look at everything, change nothing |
| Member | Write drafts, contacts, forms and segments |
| Admin | Also send, connect services, export, erase, invite and manage the plan |
| Owner | Also invite admins |

## Credentials

Store, review-site and webhook secrets are encrypted when they are saved and are never returned by the API. Configuration for the server itself belongs in the encrypted environment files.

## Records

Sending, billing, exports, erasures and changes to settings are written down with who did them and when. Consent has its own history, described under [Contacts and consent](/audience/contacts-consent).

## If you run it yourself

- Give each provider's key only the access it needs.
- Keep the queue worker and the scheduler running, since bounces and opt-outs are processed by them.
- Back the database up, and test restoring it.
- Look over who has access, and which services are connected, from time to time.
