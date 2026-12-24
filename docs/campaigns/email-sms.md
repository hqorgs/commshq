---
title: Email and SMS campaigns
description: Write, check, schedule and send a campaign.
---

# Email and SMS campaigns

## Before the first one

- **Email:** verify a sending domain, add a sender at it, and fill in the postal address under Settings. The law requires that address in marketing email.
- **SMS:** texts go through Twilio, configured on the server.

## Writing

Type the message as plain text. A blank line starts a new paragraph. The email is made from it, with a plain-text version beside it. Save a message you send often as a template.

## Checking

Preview shows the finished message. For a text, it shows how many message parts it takes. A test goes only to you, and counts toward the monthly allowance.

## Sending

Sending needs an admin or the owner. When a campaign starts, CommsHQ writes down who it is for and then works through them. A campaign can be:

- scheduled for a time in a time zone you choose
- paused while it is going out, and resumed where it stopped
- cancelled, which leaves out everybody not reached yet
- edited or deleted, until it has been sent

Texts are held between 8pm and 8am where the reader is, or in the campaign's time zone where that is not known.

## Over the API

```http
POST /api/v1/campaigns/{id}/dispatch
```

Accepts a campaign in `draft`, `scheduled` or `paused`, and answers `202`.
