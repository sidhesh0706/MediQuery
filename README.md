# MediQuery

**Search patient history and verify each answer against the source.** MediQuery brings a patient's timeline, documents, and cited answers into one workspace.

![MediQuery workspace with patient navigation and chart-specific questions](docs/screenshots/patient-search.jpg)

[Run the demo](#run-the-demo) � [Try the workflow](#try-the-workflow) � [Explore the architecture](#architecture)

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

## Architecture

| Layer | Role |
| --- | --- |
| React + Vite | Patient directory, timeline, document review, and cited answers |
| Express | Patient, document, query, and audit APIs with JWT authentication |
| FastAPI | Text extraction, OCR, embeddings, retrieval, and citation checks |
| PostgreSQL + pgvector | Chart metadata, audit events, and patient-scoped vector search |

**Full-stack development.** Copy `.env.example` to `.env`, then run `docker compose up --build`. The [frontend](http://localhost:3000), [Express API](http://localhost:5000), and [AI service docs](http://localhost:8000/docs) run locally. The AI service may download its embedding model on first use.

[Architecture notes](docs/architecture.md) � [API contract](docs/api_contract.md) � [Database schema](backend/src/db/init.sql)

MediQuery demonstrates historical record review with synthetic data. It has not been clinically validated.

