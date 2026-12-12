---
title: Frequently-bought-together lists with an LLM judge
summary: I built new "frequently bought together" lists for the popup shoppers see after adding to bag, from a map of which product types go together, style-matched candidates and an LLM judge that checks each pair. I served them as a test variant in the Go catalog API.
description: New "frequently bought together" lists from a product-type map, style-matched candidates and an LLM judge, A/B tested in the Go catalog API.
period: Nov 2026 – present
role: Designed and built
status: In A/B test
order: 7
flow:
  - Orders and carts
  - Product-type map
  - Style-matched candidates
  - LLM judge
  - Spanner
  - Go API (A/B test)
impact:
  - In an A/B test against the existing lists, shoppers clicked, opened and added to bag more from the new popup in both markets tested, and ordered more from it in most periods measured.
  - Merged the pipeline, the Go serving code and the evaluation pages in under two weeks.
tech:
  - BigQuery
  - SQL
  - LLM judging
  - Qwen3-VL embeddings
  - Go
  - Spanner
  - FastAPI
  - React
---

## The problem

After a shopper adds a product to the bag, a popup suggests products to buy with it. Evidence of what is bought
together is thin for many products, and items that share a basket are often alternatives rather than complements, so a
list built from counts alone can suggest a second dress instead of the shoes that go with it.

## What I built

- **A weekly product-type map.** Which product types go together, learned from months of orders, with each pair
  labelled by an LLM judge as complement, accessory or substitute. Business rules live in config, and blocking checks
  run before a new map is published.
- **Daily lists.** For each product, candidates come from items bought or carted together and from best sellers of its
  mapped types, with the best sellers ranked by style similarity on existing multimodal product vectors. A second LLM
  judge looks at the product photos for the first cards of the most-viewed products' lists and removes pairs it does
  not call a complement or accessory. Each list is built in rounds over its mapped types, with a brand limit on the
  best-seller fill, so that no single type or brand fills it.
- **Serving in Go.** A new test variant on the carousel API reads the lists from Spanner, falls back to the existing
  list and then to a category list, and records which list served each request. A later change returns a tracking id
  with every non-empty carousel, so that once the apps send it back with their events, each event can be traced to the
  variant and list behind it.
- **Evaluation.** A daily A/B rollup and dashboard pages in the team's monitoring app to inspect lists, judge verdicts,
  costs and the experiment.

## How it works

Scheduled BigQuery jobs rebuild the type map every week and the lists every day, and push the lists to Spanner behind
a switch. The Go service serves them only to shoppers the experiment assigns to the new variant, so behaviour for
everyone else is unchanged, and a failed read falls back to the existing list instead of an error.

The A/B page compares the two variants on totals across groups of visitors, with confidence intervals.

## Challenges

- **Complements, not look-alikes.** The first type judge called a second main item for the same occasion a
  complement. I rewrote it to judge pairs in one direction, with the business owner's guidance on which way each pair
  goes, so a hijab completes an abaya while a maxi dress is a substitute for one.
- **Variety.** Early lists often repeated a brand or a type in their first cards. I first added type and brand spread
  limits, then replaced them by building each list in rounds over its mapped types, with a brand limit on the
  best-seller fill.
- **Reading the test honestly.** The popup is a small part of a visit, so whole-visit metrics move slowly and are easy
  to misread. The A/B page shows the popup's own funnel first. It also tracks popups per visitor, which should be the
  same in both variants, and flags any window where it differs, since only the list should change.

## Team

The carousel endpoint in the Go service was built by teammates before this work, and the existing list it is tested
against belongs to another team. The monitoring app, its statistics helpers and the pipeline repository are the team's.
