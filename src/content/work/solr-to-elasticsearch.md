---
title: Moving listing pages from Solr to Elasticsearch
summary: I moved Namshi's category, brand and campaign listing pages from Solr to Elasticsearch without changing the API's response format. I designed the product index, wrote the Elasticsearch query engine for those pages, and rolled it out in stages behind an A/B experiment and a kill switch.
description: "Namshi's listing pages moved from Solr to Elasticsearch with an unchanged API. I designed the index, wrote the query engine and rolled it out in stages."
period: May 2026 – Aug 2026
role: Primary engineer, end to end
status: Shipped
order: 1
flow:
  - Product-sync events
  - Per-catalog indexer
  - Versioned index + alias
  - Query engine
  - Re-rank + hydrate
  - Listing page
impact:
  - All six Gulf markets moved from Solr to Elasticsearch in four steps (July–August 2026), ending with Solr indexing switched off.
  - A listing page with facets needs a single Elasticsearch round trip once its facet-discovery step is cached; Solr ran two queries for every such page.
  - Three index versions shipped behind aliases with no change to the page code, one of them adding normalised embeddings for a similar-products experiment.
  - Wrote three design docs, covering the request flow, the indexing flow, and a log of known Solr-versus-Elasticsearch differences, each marked with a decision or an open question.
tech:
  - Python
  - FastAPI
  - Elasticsearch
  - Apache Solr
  - Redis
  - Pub/Sub
  - Spanner
  - Bigtable
  - Kubernetes
  - Sentry
  - pytest
---

## The problem

Namshi's listing pages (categories, brands and campaigns) ran on Solr over variant-level documents and leaned on
Solr-specific features: collapsing variants into products at query time, multi-select facets, a separate query that
picks which attribute facets to show, and function-query sorts for merchandising boosts.

The goal was to serve the same pages from Elasticsearch in six markets, with the same response, facets, merchandising
sorts and learning-to-rank re-ranking, from one index that also serves vector similar-products.

## What I built

- **The index.** A bilingual (English/Arabic), product-level index per regional catalog: variant facts unioned over
  active variants, per-market prices and campaign fields, every merchandising score, and dense vectors for similar
  products. I applied the team's versioned-index-behind-alias pattern, so a full sync can fill a fresh index while
  pages keep reading the old one.
- **The engine.** The Elasticsearch query engine for listing pages (about 1,000 lines) behind the existing
  search-engine interface: filters, per-market price and new-arrival sorts, and merchandising boosts through a
  teammate's Solr-to-Painless sort compiler. The response format stayed the same, and the controller change was one
  line.
- **Facets.** Rebuilt Solr's multi-select facets as filter aggregations that each exclude their own group, cached the
  facet-discovery step in Redis, and sent hits and facets together in one `_msearch`.
- **The rollout.** An engine selector that moved traffic to Elasticsearch in stages: an A/B experiment, then five
  markets, then Saudi Arabia through a three-state remote switch that doubled as a kill switch. The engine became part
  of the re-ranker's cache key so the two engines' rankings never mixed, and every Elasticsearch phase was traced in
  Sentry.
- **The retirement.** Hard-wired Elasticsearch for listing pages, disabled the Solr consumers and reindex endpoint,
  removed their Kubernetes deployments, autoscalers and Pub/Sub subscriptions, and wrote a full-reindex consumer for
  Elasticsearch.

## How it works

Product-sync events feed the indexing consumer for each regional catalog. It reads variant snapshots and the product's
multimodal embedding from Bigtable and performance fields from Spanner, and my document builder turns them into one
product document, or a delete when no active, priced variant remains. A hash check skips unchanged documents; the rest
are bulk-written to versioned indexes behind aliases.

At request time the engine runs a small aggregation to choose which attribute facets to show (cached in Redis), then
one `_msearch` with a lean hits query and a facets query in which each facet's filter excludes its own group. The
parser maps every hit to the market's display variant, and the existing hydration and learning-to-rank re-ranker build
the response.

## Challenges

- **Facets that only showed what was already selected.** In the first draft the selected filters applied to the whole
  query. Giving every facet its own filter (all selections except its own group) reproduced Solr's tag/exclude
  behaviour.
- **Variant facts lost in a product-level index.** Sizes, colours and delivery options came from a single variant, so
  filtering on another variant's value dropped the product. I unioned them over active variants, with a test that
  inactive variants never leak.
- **A dependency hidden in the old system.** The "first activated" timestamp behind new-arrival sorting was written
  inside a Solr document's property getter. I found it while retiring Solr and ported the write into the Elasticsearch
  indexer.

## Team

The indexing consumer, its dedupe layer and the versioned-index-behind-alias pattern were existing team work that I
extended. Teammates wrote the Solr-to-Painless sort compiler and the shared re-ranker, later deployed and rewrote the
full-reindex consumer, and tuned performance on this path after launch.
