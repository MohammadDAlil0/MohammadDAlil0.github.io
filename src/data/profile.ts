// Everything on the site that is not a case study lives here.
// Case studies are Markdown files in src/content/work/.
// Wrap words in **double stars** to make them bold in: blurb, about, otherWork details and timeline details.

export interface Stat {
  value: string;
  label: string;
}

export interface TimelineItem {
  date: string;
  title: string;
  detail?: string;
  current?: boolean;
}

export interface Contribution {
  title: string;
  detail: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Fact {
  icon: 'trophy' | 'medal' | 'cap' | 'briefcase' | 'code' | 'play' | 'users' | 'spark';
  title: string;
  detail?: string;
  href?: string;
}

export const profile = {
  name: 'Mohammad Saeed Dalil',
  role: 'Software Engineer',
  company: 'noon',
  // The small pill above your name.
  kicker: 'Software Engineer at noon · Search & Discovery',
  // Used by search engines and link previews.
  description:
    'Software engineer at noon working on search and discovery for Namshi: Elasticsearch, multimodal embeddings on GPUs, and the Python-to-Go catalog migration. ICPC World Finalist.',
  // The sentence under your name.
  blurb:
    'I work on the systems that decide which products **Namshi** shoppers see. I drove the move of listing pages **from Solr to Elasticsearch**, built the **GPU pipelines** that turn products and search queries into embeddings, and now help port the catalog API **from Python to Go**.',
  email: 'mohmaddalil5@gmail.com',
  links: {
    github: 'https://github.com/MohammadDAlil0',
    linkedin: 'https://www.linkedin.com/in/mohammad-saeed-dalil/',
    icpc: 'https://icpc.global/ICPCID/77OSMHNRBT7A',
    youtube: 'https://www.youtube.com/@mohammaddalil9608',
  },
  // Put a PDF in public/ (e.g. public/cv.pdf) and set this to '/cv.pdf' to show a CV button.
  cv: '',

  stats: [
    { value: '6', label: 'Gulf markets moved from Solr to Elasticsearch' },
    { value: '2', label: 'GPU embedding pipelines built, for products and search queries' },
    { value: '100+', label: 'merged PRs and MRs across 9 repositories' },
    { value: 'ICPC', label: 'World Finalist, 2023' },
  ] as Stat[],

  about: [
    "I'm a software engineer at noon, working on search and discovery for **Namshi**, the online fashion retailer that is part of noon. Since October 2025 I've worked across the search and recommendations stack: the catalog API in Python and its Go successor, the Elasticsearch index behind listing pages, the GPU jobs that turn products and search queries into vectors, and the BigQuery pipelines that feed and evaluate them.",
    'Most of my work has been migrations that shoppers should never notice: moving listing pages from Solr to Elasticsearch in stages behind an A/B experiment, turning a notebook prototype of multimodal embeddings into a production GPU pipeline, and porting catalog endpoints from Python to Go while checking that the responses match, field by field.',
    "I enjoy the debugging this work brings, like a filtered page that returned 404 because products were tagged for markets where they had no price, or a reindex that kept redelivering the same batches because too many reads shared one event loop. I write design docs and runbooks as I go. Before noon I built Node.js backends as a freelancer and spent years in competitive programming as a contestant, problem setter and coach.",
  ],

  timeline: [
    {
      date: 'Oct 2025',
      title: 'Joined noon',
      detail: 'Started on search and discovery for Namshi after the onboarding bootcamp.',
    },
    {
      date: 'Dec 2025',
      title: 'First production work',
      detail: 'Category-aware scoping and popularity boosting for hybrid (keyword + vector) similar products.',
    },
    {
      date: 'Jan 2026',
      title: 'Attribution tokens',
      detail: 'Recommendation and autocomplete APIs return the tokens that link analytics events to the response behind them.',
    },
    {
      date: 'Feb–Mar 2026',
      title: 'Multimodal embeddings prototype',
      detail: 'Text-and-image product vectors with Qwen3-VL on vLLM; made the first commit of the embedding service.',
    },
    {
      date: 'Apr 2026',
      title: 'Embeddings in production',
      detail: 'A GPU batch job on Kubernetes with backfill and Pub/Sub reindexing, running twice a day.',
    },
    {
      date: 'May–Jun 2026',
      title: 'Solr to Elasticsearch begins',
      detail:
        "A new bilingual product index fed by the team's existing indexing pipeline, and a query engine for listing pages with multi-select facets.",
    },
    {
      date: 'Jul 2026',
      title: 'Staged rollout',
      detail: 'Listing pages served from Elasticsearch: first behind an A/B experiment, then in five markets, then in Saudi Arabia.',
    },
    {
      date: 'Aug 2026',
      title: 'Solr indexing retired',
      detail: 'Switched off Solr indexing and added a full-reindex path. Also wrote the first daily search-quality scorecard.',
    },
    {
      date: 'Sep 2026',
      title: 'Python to Go',
      detail: 'Joined the catalog migration: ported similar products and text search to the Go service.',
    },
    {
      date: 'Oct 2026',
      title: 'Vertex AI and indexing under load',
      detail:
        'Rebuilt both embedding jobs as Vertex AI pipelines with a health dashboard, paced ranking-score updates into Elasticsearch, and ported carousels, filter panels and re-ranking inputs to Go.',
    },
    {
      date: 'Nov 2026',
      title: 'Filter counts in Go',
      detail:
        'Listing pages fetch products and filter counts as two queries in one round trip, and cache the filter counts across sorts and pages.',
    },
    {
      date: 'Now',
      title: 'Catalog API in Go',
      detail: 'Porting catalog endpoints from Python to the new Go service with the team, and checking that their responses match the Python ones, field by field.',
      current: true,
    },
  ] as TimelineItem[],

  otherWork: [
    {
      title: 'Recommendation and search attribution',
      detail:
        'Returned attribution tokens from the recommendation and autocomplete APIs, and built the event mapping that reports autocomplete selections, with the chosen suggestion and its position, back to the managed search service.',
    },
    {
      title: 'Search evaluation pipelines',
      detail:
        'Wrote the first daily BigQuery scorecard comparing two search engines on real shopper behaviour (NDCG, MRR, MAP, HitRate, zero-result rate, latency), and the first export of learning-to-rank features to Bigtable. Their owners then refactored and extended both, and a later pipeline replaced the feature export.',
    },
    {
      title: 'Elasticsearch plumbing',
      detail:
        'Separate read and write clients with cached async connections, a versioned dedupe hash to force re-pushes, and per-shopper shard preference so result totals stop drifting between replicas.',
    },
    {
      title: 'Go service hygiene',
      detail:
        'A CI check that fails pull requests with stale generated protobuf code, plus routine Go toolchain and dependency upgrades.',
    },
    {
      title: 'Technical writing',
      detail:
        'Design docs for the Solr-to-Elasticsearch move, runbooks for both embedding pipelines, and a port spec, parity-log entries and diff scripts for the Go migration.',
    },
    {
      title: 'Code review',
      detail: 'Reviewed 34 pull requests from seven teammates across five repositories.',
    },
  ] as Contribution[],

  skills: [
    {
      group: 'Languages & backend',
      items: ['Python', 'Go', 'SQL', 'TypeScript', 'FastAPI', 'asyncio', 'Fiber + Uber Fx', 'Redis', 'Protocol Buffers'],
    },
    {
      group: 'Search & retrieval',
      items: [
        'Elasticsearch',
        'Facets & aggregations',
        'Vector search (kNN, HNSW)',
        'Hybrid BM25 + kNN',
        'Apache Solr',
        'IR metrics (NDCG, MRR, MAP)',
      ],
    },
    {
      group: 'ML infrastructure',
      items: ['vLLM', 'Qwen3-VL embeddings', 'Ray Data', 'Vertex AI Pipelines', 'GPU profiling (NVML)', 'Learning-to-rank features'],
    },
    {
      group: 'Data & messaging',
      items: ['BigQuery', 'Bigtable', 'Spanner', 'Pub/Sub', 'Arrow / Parquet'],
    },
    {
      group: 'Cloud & delivery',
      items: ['Google Cloud', 'Kubernetes (GKE)', 'KEDA', 'Docker', 'Kapitan', 'Pulumi alerts', 'GitHub Actions', 'Sentry'],
    },
    {
      group: 'How I work',
      items: ['Zero-downtime migrations', 'Parity testing', 'Root-cause analysis', 'Design docs & runbooks', 'Code review'],
    },
  ] as SkillGroup[],

  achievements: [
    {
      icon: 'trophy',
      title: 'ICPC World Finalist',
      detail: 'Qualified for the 47th ICPC World Finals (2023).',
      href: 'https://icpc.global/ICPCID/77OSMHNRBT7A',
    },
    {
      icon: 'medal',
      title: 'Regional medals',
      detail:
        'Qualified for the Arab Collegiate Programming Contest (ACPC) and won bronze at the Syrian Collegiate Programming Contest, both in 2022, plus one silver and four bronze medals in Aleppo collegiate contests (2019–2024).',
    },
    {
      icon: 'code',
      title: 'Problem setter and coach',
      detail:
        'Wrote about 40 algorithm problems for WeCP and local ICPC contests; taught algorithms at Aleppo University and supervised the Aleppo CPC 2022 boot camp.',
    },
  ] as Fact[],

  background: [
    {
      icon: 'briefcase',
      title: 'Freelance backend developer',
      detail: 'Node.js and TypeScript REST APIs for e-commerce, education and chat products (2023–2025).',
    },
    {
      icon: 'users',
      title: 'Software engineering intern, Manara',
      detail: 'Remote engineering program with a community of senior engineers (from June 2024).',
    },
    {
      icon: 'cap',
      title: 'B.S. Informatics Engineering, Aleppo University',
      detail: '2019–2024, top 10% of the class. Graduation project: semantic image-and-text product search.',
    },
  ] as Fact[],
};
