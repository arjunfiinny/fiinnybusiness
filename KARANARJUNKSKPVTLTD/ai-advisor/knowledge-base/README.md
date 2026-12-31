# FIINNY ERP Knowledge Base

This knowledge base is the RAG (Retrieval-Augmented Generation) foundation for the FIINNY AI Advisor. It contains comprehensive, verified documentation of every ERP module, page, feature, permission, and business workflow derived directly from the application codebase.

---

## What This Knowledge Base Contains

| Category | Description |
|---|---|
| `application/` | Architecture overview, navigation, complete route reference |
| `modules/` | Per-module documentation: dashboards, billing, worklist, inventory, reports, expenses, administration, settings |
| `workflows/` | Step-by-step business workflows: billing, payments, retailers, inventory, financial, administration |
| `permissions/` | Roles, feature permissions, subscription plan access |
| `troubleshooting/` | Common issues and their resolutions |
| `faq/` | Frequently asked user questions organized by topic |
| `glossary/` | Business and technical terminology |
| `metadata/document-index.json` | Machine-readable index of all documents |

---

## How Documents Are Organized

Each document covers **one page, feature, workflow, or topic**. Documents are kept small and focused to maximize retrieval precision.

### Document Types

| Type | Description |
|---|---|
| `application_overview` | High-level architecture and technology |
| `navigation` | Navigation structure, sidebar, and routing |
| `page_guide` | Full guide for a specific ERP page |
| `feature_guide` | Guide for a specific feature within a page |
| `workflow` | Step-by-step business process across pages |
| `permission` | Roles, access levels, subscription gates |
| `faq` | Question-and-answer format |
| `troubleshooting` | Problem → cause → resolution format |
| `glossary` | Term definitions |

---

## Metadata Structure

Every document begins with YAML frontmatter:

```yaml
---
title: Page or Feature Name
module: Top-level module (Billing, Inventory, etc.)
page: Specific page name
document_type: page_guide
route: /actual/route/path
roles:
  - admin
  - analyst
keywords:
  - keyword1
  - keyword2
related_pages:
  - Other Page Name
version: 1
---
```

### Key metadata fields for RAG indexing

| Field | Purpose |
|---|---|
| `title` | Primary document identifier |
| `module` | Broad grouping for filtering |
| `document_type` | Controls chunking strategy |
| `route` | Enables exact page lookup |
| `keywords` | Boosts retrieval on user queries |
| `roles` | Enables role-scoped answers |
| `related_pages` | Enables follow-up expansion |
| `verification_status` | Flags uncertain content for review |

---

## How Future RAG Indexing Should Consume These Files

### Chunking Strategy

1. **Keep frontmatter** with every chunk — it carries the most important retrieval signals.
2. **Split at `##` heading boundaries** — each H2 section is a natural chunk.
3. **Minimum chunk size**: 100 tokens. **Maximum**: 600 tokens.
4. **Overlap**: 50 tokens between adjacent chunks from the same document.
5. **Never split** a code block, table, or ordered list across chunks.

### Metadata Fields to Preserve at Indexing Time

Preserve these fields in the vector store record for each chunk:
- `title`, `module`, `document_type`, `route`
- `roles` (array — enables role-scoped retrieval)
- `keywords` (array — augments embedding with sparse BM25)
- `verification_status`
- `file_path` (for citation)

### Recommended Embedding Model

Use a multilingual model that handles Hindi/Marathi/English mixed text since the ERP supports all three languages. OpenAI `text-embedding-3-large` or `intfloat/multilingual-e5-large` are suitable.

---

## How to Update Documentation When FIINNY Changes

1. **New page added**: Create a new `page_guide` in the relevant `modules/` subdirectory and add its entry to `metadata/document-index.json`.
2. **Page renamed or route changed**: Update the `title` and `route` fields in the existing document. Do not delete the old document immediately — add a `deprecated_route` field noting the old path.
3. **Feature added/removed**: Update the `## Available Features` section of the relevant page guide.
4. **Permission change**: Update `permissions/roles.md`, `permissions/feature-permissions.md`, and the specific page guide.
5. **Re-index trigger**: Any change to a document should bump its `version` field. The indexing pipeline can use this to detect which documents need re-embedding.

---

## Areas That Need Manual Review

The following areas contain functionality that could not be fully verified from the frontend code alone and may require backend/Cloud Function inspection:

- Payment Links: Razorpay integration behavior and webhook handling (in `functions/src/payments.ts`)
- AI Advisor: OpenAI prompt structure and context window (in `functions/src/karanArjunAI.ts`)
- WhatsApp reminders: Message template content and delivery confirmation
- Subscription billing: Razorpay subscription lifecycle and plan upgrade/downgrade behavior
- Invoice PDF rendering: Chromium-based headless rendering details

---

## Verification Status Key

| Status | Meaning |
|---|---|
| `verified` | Behavior confirmed from frontend implementation |
| `partial` | Frontend confirmed; backend behavior needs further verification |
| `needs_verification` | Behavior inferred but not traced to implementation |
