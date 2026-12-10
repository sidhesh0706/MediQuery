# MediQuery

MediQuery helps clinicians find documented findings across a patient's medical history. Open a synthetic chart, ask a historical question, and follow the answer back to the supporting record. This is an academic prototype from CMR Institute of Technology for **BCS586 Mini Project Review 3**.

## Run the judge demo

Requires Node.js 20.19+ or 22.12+. The browser demo uses synthetic data and needs no Docker, database, or API key.

```sh
npm --prefix frontend ci
npm --prefix frontend run dev:demo
```

Open [localhost:3000](http://localhost:3000).

1. **See an answer and its evidence.** On P-0042, choose "How did HbA1c change across the recorded labs?" Click an inline citation to focus its excerpt. Select **Download PDF** to export the answer.
2. **Search a newly imported record.** Create a synthetic patient in the patient directory. In **Documents**, choose **Use sample lab panel**, paste synthetic text, or drop a UTF-8 TXT file (up to 32 KB). Review the extracted text and select **Save to chart**.
3. **Follow a record through the workflow.** Choose **Ask about this record**, then **Search records**. The sample panel contains an HbA1c reading of 6.4%. Check the timeline or switch patients to see the record's chart boundaries.

The browser demo handles TXT import and local search. Demo additions are kept in tab session storage where available. Use synthetic records only.

## Screenshots from Review 3

![Patient search workspace](docs/screenshots/patient-search.jpg)

![Sample answer with linked source evidence](docs/screenshots/answer-with-evidence.jpg)

| Timeline | Synthetic TXT import | PDF export |
| --- | --- | --- |
| ![Patient timeline](docs/screenshots/timeline.jpg) | ![TXT import and review](docs/screenshots/text-import.jpg) | ![Cited clinical history PDF](docs/screenshots/pdf-export.jpg) |

## Full-stack architecture

| Layer | Responsibilities |
| --- | --- |
| React + Vite | Patient directory, chart search, timeline, document review, citations, and PDF export |
| Express | JWT-protected APIs for patients, documents, queries, and audit events |
| FastAPI | PyMuPDF extraction, Tesseract OCR, chunking, MiniLM embeddings, retrieval, and citation checks |
| PostgreSQL 16 + pgvector | Patient and document metadata, audit events, and 384-dimensional embeddings |

The full stack supports PDFs, scanned images, and TXT through the backend ingestion API. It uses overlapping 500-word chunks and retrieves up to five passages within the requested patient and date range. Safety checks flag requests for diagnosis, prescriptions, dosage, treatment, or prognosis. The generation pipeline requires document/page citations and filters out sentences without accepted citations.

### Run the full stack locally

Start Docker Desktop, copy `.env.example` to `.env`, and run:

```sh
docker compose up --build
```

The frontend is on [localhost:3000](http://localhost:3000). The Express API is on [localhost:5000](http://localhost:5000), and the FastAPI docs are on [localhost:8000/docs](http://localhost:8000/docs). The first AI-service run may need internet access to download the embedding model. Leave `ANTHROPIC_API_KEY` blank to use the backend's retrieval-based fallback.

See [the architecture notes](docs/architecture.md), [API contract](docs/api_contract.md), and [database schema](backend/src/db/init.sql).

## Team

- **Sidhesh Panda** (1CR24CS179)
- **Venkatesh B Kulkarni** (1CR24CS207)
- **Guide:** Mrs. Lynsha Helena Pratheeba H P, Assistant Professor

MediQuery is intended for historical record review using synthetic data. It is an academic prototype and has not been clinically validated.

