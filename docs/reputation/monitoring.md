---
title: Reputation
description: Watch your Google and Yelp reviews, reply to Google reviews, and be told when sentiment turns.
---

# Reputation

## Listings

Connect Google Business or Yelp on the Integrations page, then add each listing on the Reputation page. New reviews are fetched on a schedule.

- **Google Business Profile (OAuth)**: Sign in with Google on Integrations to list your managed locations (`accounts/{account}/locations/{location}`), sync every page of reviews, and post or remove owner replies directly from CommsHQ.
- **Google Places (API key)**: Paste a Google Places API key (`AIza...`) on Integrations and add any listing by its Google Place ID (`ChIJ...`) to start watching reviews right away without waiting on Business Profile OAuth approval.
- **Yelp**: Paste a Yelp Fusion API key on Integrations and add your Yelp business ID or alias.

Other social networks are not watched yet.

## Reviews

Each review is kept with its rating, text and link, and is judged positive, neutral or negative from its rating and wording. That is a help in sorting, not a verdict, so read the review before you act on it.

Mark any review as being looked at, answered or ignored. For listings connected through Google Business Profile OAuth, you can also post, edit or remove your public owner reply directly from the Reputation page. Answers for Yelp and read-only Google Places listings are written on the platform itself.

## Alerts

A rule watches one number over the last hour, day, 7 days or 30 days:

- negative reviews
- negative reviews nobody has answered
- all reviews
- the average rating

When it crosses your line, an alert is raised once and then stays quiet for a time you set.
