---
title: Contacts and consent
description: Who is on the list, what they agreed to, and how opting out works.
---

# Contacts and consent

A contact has an email address, a phone number, or both, with a name, a status and where it came from. An email address appears once in a workspace.

## Contact states

| Status | Meaning |
| --- | --- |
| `active` | Can be written to, on the channels they agreed to |
| `pending` | Signed up and has not confirmed yet |
| `unsubscribed` | Asked not to be written to |
| `suppressed` | Bounced, complained, or was blocked by the workspace |
| `archived` | Kept, and never written to |

## Consent

Every yes and every no is added to a history with its channel, source, policy version, proof and time. Entries are never edited. Email and SMS are agreed to separately, so somebody can be on the list for one and not the other.

Consent is checked for each person as each message leaves, not only when a campaign is created. Somebody who opts out while a campaign is going out gets nothing further.

A form with double opt-in sends a confirmation link that works for 48 hours. The link opens a page with a button, because mail scanners open links by themselves and must not confirm on somebody's behalf.

## Opting out

- Every email has an unsubscribe link and the one-press header that mail apps turn into a button.
- The preferences page lets a reader choose email, SMS, both or neither.
- Replying `STOP` to a text ends texts. `START` begins them again.

An opt-out survives imports, edits and erasure. Only a new yes from the person ends it.

## Requests about somebody's data

An admin or the owner can download everything held about one contact, and can erase them. Erasing is permanent. What is kept is the record that the address opted out, so that it is not written to again.
