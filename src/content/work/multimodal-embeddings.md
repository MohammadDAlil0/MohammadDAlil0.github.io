---
title: Multimodal product embeddings, from prototype to GPU pipeline
summary: Each product gets one vector (an embedding) computed from its text and images by an open vision-language model, used for similar-product recommendations and vector search. I prototyped the approach, started the service that produces the vectors, and co-built the production GPU pipeline.
description: One vector per product from its text and images, for similar items and vector search. I prototyped it, started the service and co-built the GPU pipeline.
period: Feb 2026 – Oct 2026
role: Prototyped, started and co-built
status: Shipped
order: 2
flow:
  - BigQuery queue
  - Images + prompt
  - Qwen3-VL on vLLM
  - Bigtable
  - Pub/Sub reindex
  - Elasticsearch kNN
impact:
  - One multimodal vector replaced separate text and image vectors on the search index, for both similar products and vector retrieval.
  - Ran in production twice a day from April to October 2026, keeping the GPU busy for most of each run, before moving to Vertex AI.
  - Its vector table feeds the team's downstream jobs, from learning-to-rank training to query-encoder evaluation.
tech:
  - Python
  - vLLM
  - Qwen3-VL-Embedding-2B
  - Ray Data
  - PyTorch
  - BigQuery
  - Bigtable
  - Pub/Sub
  - Kubernetes (GPU)
  - Elasticsearch kNN
  - Cloud Monitoring
---

## The problem

Product vectors came from two separate hosted models, one for text and one for images, called from inside the Python
monolith. The team wanted a single multimodal vector per product from an open vision-language embedding model,
produced by a standalone GPU job, stored for low-latency serving, kept fresh on the search documents without full
reindexes, and in the same vector space as a planned query encoder.

## What I built

- **The prototype.** Embedded products from text plus images with Qwen3-VL-Embedding-2B on vLLM, evaluated it first on
  the public Amazon ESCI benchmark, replaced per-product HTTP calls with in-process batching (about 21–22 products per
  second on one H100), and drafted the two-tower retrieval design.
- **The service.** Made the first commit of the embedding service, ported the monolith's embedding workflow onto
  self-hosted vLLM, and wrote the first end-to-end pipeline. After a teammate rebuilt its core on Ray Data, I added the
  Pub/Sub reindex stage and a streaming backfill mode.
- **The data jobs.** Built the BigQuery jobs around the GPU step: the embedding queue (adapted from an earlier team
  job), backfill, a reset that keeps the costly vector table, dedupe, the vector table that downstream jobs read, and
  hourly health metrics. Moved attribute parsing from Python into SQL.
- **Production.** Switched on the GPU CronJob and moved it to twice a day, tuned shared memory and the Ray object store
  for the pod, and added a "running too long" alert that catches a stuck run within hours.
- **The index.** Moved the product mapping to new indexes with L2-normalised 1,024-d and 2,048-d cosine fields
  (BBQ-quantised HNSW) and pointed similar products at the 2,048-d field.

## How it works

Twice a day, a BigQuery job queues products that were never embedded, plus products whose content changed. The GPU job
fetches up to three resized images per product, builds a prompt from its attributes, and runs Qwen3-VL-Embedding-2B in
vLLM's pooling runner to produce one 2,048-d unit vector.

Writes follow a strict order: Bigtable first (the serving store), then Pub/Sub so the indexers rebuild those documents
with the new vector, then BigQuery, which takes the product off the queue. The index keeps L2-normalised 1,024-d and
2,048-d Matryoshka slices, and similar products and vector search run kNN on the 2,048-d field.

## Challenges

- **Silent image failures.** A vision-language model returns a valid-looking vector even when the image never reaches
  it. I built a test that embeds one product through several image-loading paths and compares each vector with a
  CDN-loaded reference and a text-only vector.
- **Write ordering across three stores.** A document reindexed before its new vector lands in Bigtable is rebuilt with
  the old one, and the BigQuery write must come last because it takes the product off the queue. The pipeline enforces
  Bigtable, then Pub/Sub, then BigQuery.
- **Data-shape bugs that fail quietly.** Ray Data hands list columns to batch code as NumPy arrays, so an
  `isinstance(list)` check dropped every image; BigQuery stores a NULL array as an empty one, so an `IS NULL`
  predicate never matched. I fixed both, and made malformed image keys fall back to a text-only embedding.

## Team

Teammates built the Ray Data core and most of the throughput tuning, the production prompt and image loading, the GPU
node pool and deployment target, the item and query encoder models, the switch of the search indexer to the new
vectors, and the content-hash re-embedding rule.
