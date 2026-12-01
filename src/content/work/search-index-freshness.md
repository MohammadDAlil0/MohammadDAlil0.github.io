---
title: Keeping the search index fresh under load
summary: Ranking scores change in bursts several times a day, and every change used to rebuild a whole search document. I built a paced, score-only update path for them, plus two indexing fixes, bounding reads to stop batch redelivery and tagging markets only where a product can be sold.
description: I built a paced, score-only update path for ranking scores that change in bursts, plus fixes for batch redelivery and market tagging in the search index.
period: Sep 2026 – Oct 2026
role: Built the score consumer and both fixes
status: Shipped
order: 5
flow:
  - Scoring pipeline
  - Pub/Sub (changed keys)
  - Paced consumer per market
  - Spanner (latest scores)
  - Partial update
impact:
  - Score-only changes became partial updates of just the score fields, with no snapshot read, embedding or document rebuild.
  - By design, score bursts wait in Pub/Sub and drain at a configurable pace instead of hitting the cluster that serves listing pages at full speed.
  - Bounded concurrent reads in the indexing consumers, so a failed batch now sends back 10 messages instead of 50.
  - Facets and totals in the smaller Gulf markets no longer count products that cannot be sold there, for every document indexed since the fix.
tech:
  - Python
  - asyncio
  - Elasticsearch
  - Pub/Sub
  - Spanner
  - Bigtable
  - Kubernetes
  - KEDA
  - Kapitan / Terraform
  - pytest
---

## The problem

A batch pipeline recomputes product ranking scores several times a day, and every changed score went through the
full-reindex queue: each one rebuilt the whole Elasticsearch document, vectors included, even when only a few numbers
had changed. These runs arrive in bursts while the same cluster keeps serving listing pages.

In the same month I fixed two indexing bugs. Read timeouts under concurrent load made the consumers redeliver whole
batches, and market tagging counted products in markets where they could not be sold.

## What I built

- **A score-update topic** with one subscription per catalog market, managed as code.
- **The score consumer.** Maps child SKUs to parents, reads the latest scores from Spanner in chunks of 500 (under the
  SQL parameter limit), and sends bulk partial updates of only the score fields. Documents missing from the index are
  skipped; creates and deletes stay with the full sync.
- **Pacing instead of autoscaling.** Replaced backlog autoscaling with a per-process documents-per-second budget and a
  single replica per market, so extra pods cannot multiply the write rate.
- **The redelivery fix.** Capped concurrent Bigtable reads per indexing call, raised and exposed the read deadlines,
  and cut reindex batches from 50 to 10 messages, with tests for the cap and the deadlines.
- **The market-tagging fix.** The indexer now tags a market only when an active variant has a positive price there.

## How it works

After the scoring pipeline writes changed scores to Spanner, it publishes only the changed product-and-market keys to
a dedicated topic. One consumer per market pulls batches and processes several at once on a single asyncio event loop.

Before each chunk, a batch reserves a slot on a per-process budget (`start = max(now, next_free_at)`, then
`next_free_at = start + n / rate`) and sleeps until its start. Nothing is awaited between that read and write, so
concurrent batches get back-to-back slots without a lock. Excess load simply waits in Pub/Sub, which is safe because
messages carry only keys and the scores are read at write time.

## Challenges

- **Small writes are not small.** Elasticsearch rewrites the whole stored document, vectors included, even for a
  partial update, so full-speed drains risked overloading the shared cluster. Autoscaling would multiply any
  per-process limit, so the design is one paced pod per market: a longer drain in exchange for a predictable load.
- **A CPU bottleneck that looked like a slow backend.** The errors were read timeouts, but every chunk read of a call
  started at once on one event loop, so the reads shared a core and missed the deadline together. The fix caps
  concurrent reads with a semaphore and starts each read's deadline only once it has a slot; smaller batches shrink
  what one nack sends back.
- **A symptom far from its cause.** A filtered listing in one market returned 404 while the unfiltered page's facet
  offered products for that filter. Tracing it through visibility flags, the snapshot store, the index document, the
  parser and hydration showed that market tags came from product-level visibility while prices came from per-market
  variants. Fixing the indexer instead of the query keeps facets, totals and results consistent for both the Python
  and the Go services.

## Team

Teammates own the scoring pipeline and the full-reindex event-loop rewrite. My consumer and the redelivery fix shipped
inside their pull requests.
