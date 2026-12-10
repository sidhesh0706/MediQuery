# MediQuery

**Search patient history and verify each answer against the source.** MediQuery brings a patient's timeline, documents, and cited answers into one workspace.

![MediQuery workspace with patient navigation and chart-specific questions](docs/screenshots/patient-search.jpg)

[Run the demo](#run-the-demo) � [Try the workflow](#try-the-workflow) � [Architecture](#system-architecture) · [RAG pipeline](#retrieval-augmented-generation)

## Run the demo

Use Node.js 22.12 or later. From the repository root:

```bash
npm --prefix frontend ci
npm --prefix frontend run dev:demo
```

Open [localhost:3000](http://localhost:3000). The demo runs in the browser with synthetic charts and needs no Docker, database, or API key.

## Try the workflow

1. **Search a chart.** Open patient **P-0042** and select **How did creatinine change in early 2022?**
2. **Verify the answer.** Select an inline citation to jump to its source excerpt. Open the cited record or download the answer as a PDF.
3. **Search a document you add.** In **Documents**, use the sample lab panel or import a synthetic UTF-8 TXT file. Save to the chart, then select **Ask about this record**.

![Cited answer with the supporting record excerpts shown alongside it](docs/screenshots/answer-with-evidence.jpg)

[Patient timeline](docs/screenshots/timeline.jpg) � [Document import and text review](docs/screenshots/text-import.jpg)

## System architecture

The Docker stack runs four services. Express manages the application API and authentication. FastAPI processes documents and answers chart queries. Both services use PostgreSQL for their respective data paths.

```mermaid
flowchart LR
    UI["React + Vite workspace"] -->|"REST requests"| API["Express API"]
    API -->|"Ingest and query"| AI["FastAPI retrieval service"]
    API -->|"Metadata and audit events"| DB[("PostgreSQL + pgvector")]
    AI -->|"Store and retrieve text vectors"| DB
```

| Component | Responsibility |
| --- | --- |
| **React + Vite** | Patient directory, clinical timeline, document review, linked citations, and PDF export |
| **Node.js + Express** | JWT authentication, patient and document endpoints, file storage, query forwarding, and audit logging |
| **Python + FastAPI** | PDF parsing, OCR, chunking, embeddings, retrieval guardrails, and citation processing |
| **PostgreSQL 16 + pgvector** | Patient and document metadata, extracted passages, 384-dimensional embeddings, and audit events |

## Retrieval-augmented generation

### Document ingestion

1. **Extract text.** PyMuPDF reads text from PDF pages. Tesseract handles scanned pages and images. The ingestion service also reads plain-text records.
2. **Preserve the source.** The pipeline classifies the document, extracts a date where available, and splits each page into chunks of up to **500 words** with **50 words of overlap**. Each chunk retains its patient, document, and page identifiers.
3. **Index the passages.** `sentence-transformers/all-MiniLM-L6-v2` creates a **384-dimensional embedding** for each chunk. PostgreSQL stores the vector alongside the source text and metadata in pgvector.

### Question answering

1. **Check the request.** The service screens for diagnosis, prescribing, dosage, treatment, and prognosis requests before retrieval.
2. **Retrieve within the chart.** The service embeds the question and applies the selected patient ID and optional date bounds in SQL. pgvector ranks the eligible chunks by cosine distance and returns up to **five** passages.
3. **Generate from the evidence.** With an Anthropic API key, the service sends the retrieved passages and their source metadata to Claude. The local backend fallback builds a cited response from the top passage.
4. **Validate citation references.** The post-processor keeps sentences whose `[document_id:page]` references resolve to retrieved passages. It returns the cited metadata and verbatim excerpts so reviewers can check the answer against the source. If no eligible evidence or valid cited sentences remain, the service returns **Not found in the available records**.

## Demo and full-stack operation

| | Browser demo | Full-stack API |
| --- | --- | --- |
| **Data** | Bundled synthetic charts and records added in the browser | Documents and chunks stored in PostgreSQL |
| **Import** | UTF-8 TXT upload or pasted text | PDF, scanned image, and TXT ingestion |
| **Answers** | Curated sample answers and local chart text search | Patient-scoped vector retrieval and cited generation or fallback |
| **Setup** | Node.js and the frontend dependencies | Docker Compose, database, and an optional generation API key |

The browser demo keeps additions in the current tab's session storage when available. To start the full stack, copy `.env.example` to `.env` and run:

```bash
docker compose up --build
```

The [frontend](http://localhost:3000), [Express API](http://localhost:5000), and [FastAPI docs](http://localhost:8000/docs) run locally. The AI service may download its embedding model on first use. Leave `ANTHROPIC_API_KEY` blank to use the backend fallback.

[Architecture notes](docs/architecture.md) · [API contract](docs/api_contract.md) · [Database schema](backend/src/db/init.sql)

MediQuery demonstrates historical record review with synthetic data. It has not been clinically validated.
