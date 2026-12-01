---
title: Similar-products recommendations on multimodal vectors
summary: The "similar items" carousels on Namshi product pages moved from a hybrid keyword-and-vector service to search on one multimodal embedding, then from Python to Go. I was the main developer of the vector serving path and wrote the Go port.
description: "Namshi's similar-items carousels moved to one multimodal embedding, then to Go. I was the main developer of the vector serving path and wrote the Go port."
period: Nov 2025 – Sep 2026
role: Contributor, then main developer
status: Shipped
order: 6
flow:
  - Anchor product
  - Bigtable lookup
  - Truncate + normalise
  - Filtered kNN + boosts
  - Product cards
  - Daily evaluation
impact:
  - Before launch, the Go port returned the same 50 of 50 neighbours as Python for a replayed product, in the same order and with the same scores.
  - After launch, cards matched Python on prices, stock, delivery promise and badges.
  - Three vector fields became two normalised fields from one 2,048-d embedding (the full vector and its 1,024-d prefix).
  - Removed the legacy similar-products endpoints (about 750 lines), leaving a single vector path.
tech:
  - Go
  - Fiber
  - Uber Fx
  - Python
  - Elasticsearch kNN
  - function_score
  - Qwen3-VL embeddings
  - Bigtable
  - Protocol Buffers
  - buf
  - BigQuery
  - GitHub Actions
---

## The problem

Product pages show carousels of similar items. The first hybrid keyword-and-vector version scoped results by department
and exact leaf category, and boosted popularity only on the keyword side, so vector hits were ranked on similarity
alone.

Moving to one multimodal vector brought new needs: an offline comparison with no relevance labels, scoping from
leaf-only category codes, identical vector handling at index and query time, and finally a Go service that returns the
same payloads as Python.

## What I built

- **Better scoping and scoring.** In a hybrid service a teammate designed, I scoped candidates to a category-path
  ancestor instead of department plus exact leaf, and moved kNN into the query so the popularity boost also ranks
  vector hits.
- **A label-free offline benchmark.** For 10 products in each of 10 categories, it pools the top-30 neighbours from a
  candidate vector index and from production, has a cross-encoder grade every pair, and compares NDCG, Recall and MRR.
- **Serving paths for the new vectors.** Hybrid and pure-vector variants, category scoping from leaf-only codes, a
  market filter, and both variants on the app's recommendations API.
- **Identical vectors on both sides.** Index and query time truncate and L2-normalise the same way, and Python and Go
  tests assert unit norm and dimension. I ran a 2,048-d arm next to the 1,024-d one, then made 2,048-d the default.
- **The Go port.** Fiber, Uber Fx, the typed Elasticsearch client and protobuf decoding from Bigtable, plus buf code
  generation with a CI check that fails on stale generated code, and a Go-versus-Python parity script.

## How it works

For an anchor product, the service reads its attributes and 2,048-d embedding from Bigtable, truncates the vector to
the serving dimension, L2-normalises it the same way as at index time, and looks up the leaf category's real path in
the category tree.

One Elasticsearch query runs kNN on a quantised HNSW cosine field, filtered to the anchor's category branch and market,
excluding the anchor (and optionally its brand). A `function_score` combines similarity with popularity and
category-proximity weights, and hits above a minimum score come back as product cards. Offline, daily jobs tie carousel
impressions to clicks, wishlist adds, cart adds and purchases to score each carousel variant.

## Challenges

- **Category codes that mislead.** Rebuilding the hierarchy by splitting leaf codes produced parent codes that do not
  exist, because a child's code is not always prefixed by its parent's. The fix was to look up each leaf's real path in
  the category tree.
- **Matching legacy card behaviour.** Delivery-promise badges depend on the shopper's coordinates, which the first
  version did not pass through, and the outlet flag had to follow the last in-stock variant to match Python. I fixed
  both and verified them on 60 of 60 sampled requests; the outlet fix lives in the shared card builder, so it aligned
  other carousels too.

## Team

Teammates designed the original hybrid service, led the embedding migration that introduced the new vectors, and own
the evaluation pipeline.
