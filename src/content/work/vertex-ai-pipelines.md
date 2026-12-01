---
title: Embedding pipelines on Vertex AI
summary: I rebuilt the two GPU jobs that turn products and search queries into vectors as Vertex AI pipelines that request a GPU only when there is work, with memory profiles per GPU type, record-for-record tests against the old job, and a health dashboard for both.
description: I rebuilt the two GPU jobs that turn products and search queries into vectors as Vertex AI pipelines that request a GPU only when there is work.
period: Jul 2026 – Nov 2026
role: Primary author (team project)
status: Scheduled in production
order: 4
flow:
  - Queue snapshot
  - CPU preflight
  - vLLM on any free GPU
  - Vector checks
  - Bigtable + reindex
  - Mark done
impact:
  - Put both pipelines on twice-daily production schedules in October 2026.
  - Removed the old GPU CronJobs in November 2026, along with the code that only they used, after the pipelines took over.
  - Verified new records against a live run of the old job on 15 edge-case products. Attribute cells and BigQuery output matched byte for byte, and embeddings were identical apart from a retired field.
  - Benchmarked 24.3 products per second on an A100 80GB and 37.4 on an H100, and traced the limit to the host CPU.
  - Built the embeddings health dashboard, with per-stage status, backlog charts, a drain estimate and BigQuery cost guards.
tech:
  - Python
  - Vertex AI Pipelines
  - Kubeflow
  - vLLM
  - NVML
  - BigQuery
  - Bigtable
  - Pub/Sub
  - Protocol Buffers
  - Arrow / Parquet
  - FastAPI
  - React
---

## The problem

Search and recommendations read two kinds of vectors: product embeddings, and query embeddings from a fine-tuned query
encoder. Both came from CronJobs on a dedicated GPU pool, and the team was moving its ML jobs to Vertex AI Pipelines
with on-demand GPUs.

The move had to keep the record formats that downstream readers decode, run on whichever GPU type freed up first, keep
the query model's training-parity check, and make stalls visible across scheduled BigQuery jobs, a GPU job and several
storage systems.

## What I built

- **The product pipeline.** Three Kubeflow steps: a CPU preflight, a vLLM job on whichever on-demand GPU the team's
  fallback gets first, and a CPU publish step that re-validates every vector before writing it.
- **The query pipeline.** The same three-step pattern, porting the team's inference contract and 100-query
  training-parity gate, with schema checks on the model version's tables and pinned model downloads.
- **GPU memory planning.** Per-GPU vLLM profiles (L4, A100, H100) backed by a model of vLLM's start-up memory: weights,
  the image profiling pass and the KV cache. Tests check that every profile fits its card, and each run records NVML
  samples of GPU busy time and peak memory.
- **The queues.** Extended the content-hash re-embed rule to the backfill queue, and moved per-run schema migrations out
  of the twice-daily job.
- **The health dashboard.** An hourly metrics job that never reads vectors, and the embeddings section of the team's
  FastAPI + React monitoring app: per-stage status cards, backlog charts, a drain estimate and BigQuery cost guards,
  covered by 83 backend tests.

## How it works

A CPU step snapshots the queue, pins exact model file versions and checks write permissions on every sink, so a
misconfigured run or an empty queue never requests a GPU. The GPU step loads the model in vLLM with the profile for
whichever machine it got. For products, a background thread downloads the next chunk's images over HTTP/2 while the
current chunk embeds; failed calls are retried one product at a time, and the job stops if more than 10% of a chunk
fails.

A publish step re-checks every vector (2,048 finite values of unit length), then writes Bigtable, then the reindex
messages, then the BigQuery row that takes the product off the queue, so a run that fails part-way leaves its work
queued.

## Challenges

- **The CPU was the bottleneck.** NVML samples showed an A100 80GB busy only 60% of the time and an H100 40%, with
  image downloads under 3%. Prompt building and image preprocessing set the pace, so bigger batches would not help, and
  the H100's lead came largely from its faster host CPU.
- **A hidden downstream cost.** A downstream enrichment job matched rows on an empty array field, so leaving a retired
  field NULL would have made it rewrite every row on every run. I flagged it as a cut-over prerequisite and removed the
  predicate.
- **Alerts that fit on-demand GPUs.** A run can wait hours for a GPU and publishes once at the end, so "stalled" means
  a queue older than six hours with nothing embedded since, and it turns a card amber, not red.

## Team

Teammates built the pipelines repository, its CI/CD and schedule tooling, the GPU fallback, the query encoder's
inference contract and parity check, and the content-hash re-embed rule. The earlier GPU query worker on Kubernetes was
co-built with a teammate.
