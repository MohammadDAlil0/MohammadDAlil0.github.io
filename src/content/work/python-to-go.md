---
title: Porting the catalog API from Python to Go
summary: One of several engineers moving Namshi's catalog API from a Python monolith to a new Go service. I ported the text-search integration, carousels, filter panels and the model inputs for personalised re-ranking, added a shared facets cache, and triaged response differences on the endpoints I ported until each was fixed or explained.
description: "Moving Namshi's catalog API from Python to Go with the team. I ported text search, carousels, filter panels and ranking inputs, and added a facets cache."
period: Sep 2026 – present
role: Core contributor
status: Shipped
order: 3
flow:
  - Request
  - Go catalog service
  - Redis caches
  - Elasticsearch / search backends
  - CatBoost re-rank
  - Diff against Python
impact:
  - Replaced a temporary Elasticsearch stand-in with a full Go port of the managed text-search integration.
  - Verified the late-October listing-page fixes by live replay against Python, with zero product-URL mismatches across about 20,000 replayed cards.
  - Fixed parity bugs on both sides, including five merged fixes to the Python service.
  - Wrote nine merged Go pull requests, about 3,600 lines of production Go and 3,400 lines of tests.
tech:
  - Go
  - Fiber
  - Uber Fx
  - Elasticsearch
  - Redis
  - Bigtable
  - Spanner
  - Protocol Buffers
  - CatBoost
  - BigQuery
---

## The problem

The catalog API behind listing and search pages, carousels and recommendations was moving to a Go service built on
Fiber and Uber Fx. Each endpoint had to return the same JSON as Python on real traffic before traffic could move.

Text search still used a temporary Elasticsearch stand-in for the managed search service, and several endpoints existed
only in Python. And because parity was checked by diffing two separate calls, one to each service, ranking churn,
Elasticsearch nondeterminism, cache timing and Python's own bugs all looked like Go regressions.

## What I built

- **Text search in Go.** A request compiler for the managed search service that rebuilds Python's filter expression
  clause by clause, with self-excluding facet specs, plus a Redis result cache whose entries serve both UI languages.
- **Carousels and filter panels.** Split the listing path into prepare, retrieve and execute steps, so full pages,
  carousels and filter panels share one retrieval path. Kept Python's validation error strings, because clients may
  match on them.
- **Personalised re-ranking inputs.** Ported the serving side from a teammate's Python implementation: shopper profiles
  read from Bigtable in parallel with item and page features, with the training SQL's exact null rules so the model
  sees what it was trained on.
- **Search-routing controls.** Ported the router's experiment controls from the Python service, with independently
  salted buckets so adding a new experiment did not reshuffle visitors already assigned to the existing one.
- **Hits and facets split.** Each listing-page call became a hits body and a facets body in one `_msearch` (the design
  I had built in Python earlier), behind a new Redis facets cache that ignores sort and page. Facet failures never
  block products, and partial facets are never cached.
- **Search totals.** Text searches served by Elasticsearch take their result count from an exact count body in the
  same multi-search request, with the shopper's filters applied and a cap at the result window, so pages stop at that count. A
  failed count falls back to the facets body's total.
- **Parity triage.** BigQuery analyses and live replays of captured requests, then a decision for every difference on
  my endpoints: fix Go, fix Python, or record it as accepted with a reason.

## How it works

Listing-page requests go to Elasticsearch. Text searches go to a router that picks a search backend per query, with a
fallback when the chosen backend fails.

Listing pages check Redis for a frozen re-rank window and for cached facets. On a miss they send hits and facets as one
`_msearch` (hits alone when facets are cached), then send the top results with item, page and, for personalised
models, shopper features to a CatBoost ranking service. The Python and Go services both capture request/response
pairs, and a consumer diffs them into BigQuery for triage.

## Challenges

- **Nondeterminism or a bug?** Approximate kNN and sampled facet counts change between calls. Identical request
  bodies, a three-day consistency analysis and interleaved live replays (two Python and two Go calls per seed) showed
  that the remaining similar-products differences came from Elasticsearch, not from Go.
- **Fixing the reference instead of copying it.** Some differences were bugs in Python itself, such as a shared
  re-rank window whose order depended on which page filled the cache first, and a floating-point rounding edge case.
  I fixed these in Python rather than porting them.
- **Training/serving skew.** The personalised models were trained on SQL-computed features, so every lookup, null rule
  and missing-value convention was reproduced in Go and pinned by about 480 lines of tests.

## Team

Teammates built the service skeleton, the Elasticsearch listing path and re-ranker, the search router and the
backends behind it, the personalised models, the routing design I ported, and the diff pipeline.
