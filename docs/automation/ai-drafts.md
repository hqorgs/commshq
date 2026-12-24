---
title: AI drafts
description: Ask for a draft, and decide whether to use it.
---

# AI drafts

Say what a campaign is about, and CommsHQ asks a Claude model on Amazon Bedrock for a draft. The draft waits for a person to accept it or turn it down, and an accepted one goes into the campaign form to be edited.

- A plan includes a number of drafts a month. The next one is refused, never billed.
- The draft, the model that wrote it and the decision are kept. What you typed to ask for it is not.
- Viewers cannot ask for drafts or decide on them.

A draft can be wrong. Check its facts, and do not put secrets or customers' details in the request.

## Over the API

```http
POST /api/v1/ai/generate
POST /api/v1/ai-generations/{id}/decision
```
