---
title: Signup forms
description: Put a signup form on your own site and record who agreed to what.
---

# Signup forms

Choose what a form asks, then copy its code into your page. It is plain HTML: no script, no styling and no tracking. After changing what a form asks, paste its code again.

## Settings

- The audience new readers join, and the name they see.
- Double opt-in, so readers confirm by email first.
- Your own questions, whose answers can be used in [segments](/audience/segments-imports).
- Texts, with a phone number and a separate box to agree to them.
- The sites allowed to use the form, and the page to return to after confirming.

## Posting to a form yourself

```http
POST /forms/{formUuid}/submit
Content-Type: application/json
```

```json
{
  "email": "reader@example.com",
  "firstName": "Ada",
  "lastName": "Lovelace"
}
```

The answer says whether the reader still has to confirm. A page that posts a form the ordinary way gets a page back instead of JSON.

## Links in emails

| Path | Purpose |
| --- | --- |
| `GET /confirm/{token}` | A page with a button that confirms |
| `GET /preferences/{token}` | The reader's choices, and `POST` to change them |
| `GET /unsubscribe/{token}` | A page with a button that unsubscribes |
| `POST /unsubscribe/{token}` | What a mail app's own unsubscribe button uses |

Each link is signed for one purpose and one person.
