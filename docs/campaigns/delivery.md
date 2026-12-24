---
title: Delivery
description: Domains, limits, bounces, and what happens when an email cannot be sent.
---

# Delivery

## Your domain

Add a domain and publish the three DNS records shown: one that proves it is yours, a DKIM key so your mail is signed as you, and a DMARC policy that only reports. Email cannot be sent from a domain until it is verified.

## A careful start

Mailbox providers distrust a domain that suddenly sends a lot. A new domain may reach a limited number of people a day, and the limit rises over the first weeks. A campaign larger than the day's limit carries on the next day.

## Bounces and complaints

Returned mail is read every few minutes. An address that does not exist, or whose owner marks the mail as spam, is not written to again. If too large a share of the last week's mail bounces or is complained about, sending stops.

## Trying again

| What happened | What CommsHQ does |
| --- | --- |
| The mailbox or server was busy | Tries again after 5 minutes, 30 minutes and 2 hours |
| The address does not exist | Stops, and leaves the address out from now on |
| The connection broke before the answer came | Marks it unknown and never sends it again, since it may have arrived |

A campaign with failures has a button that tries the failed recipients again. Nobody is sent the same campaign twice.

## Results

A campaign shows how many people were sent to, skipped or failed. Opens and clicks are not tracked.
