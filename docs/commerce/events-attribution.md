---
title: Store orders and revenue
description: Connect Shopify or WooCommerce and see what followed an email.
---

# Store orders and revenue

## Connecting a store

Add the store on the Commerce page. It gives you a webhook address and says which topics to send to it. Every message is checked against the store's signing secret, and one that arrives twice is counted once.

| Store | What is read |
| --- | --- |
| Shopify | New orders, fulfilments, refunds, and checkouts for cart reminders |
| WooCommerce | New orders, completed orders and refunds |

Products, stock, coupons and past orders are not read.

## Who the order is from

An order is matched to a contact by its email address. A buyer who is not a contact is not added: buying something is not agreeing to marketing.

## Revenue

An order from a contact is credited to the last email they were sent in the five days before it, whether a campaign or an automation sent it. An order is credited once. Analytics shows the total for each campaign and automation, in the currency it was paid in.

## Following up

Start an [automation](/automation/journeys) from a purchase or an abandoned cart, or use orders as a rule in a [segment](/audience/segments-imports).
