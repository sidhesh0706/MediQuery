# MediQuery Architecture Documentation

Clinical History Intelligence and Retrieval Assistant for doctors. RAG system organizing patient historical documents into a chronological timeline and answering natural language queries with strict citation grounding.

## High-Level Topology

```
+-----------------------------------------------------------+
|                   React Frontend (Vite)                   |
| - Timeline view with date range filter                    |
| - Document upload interface                               |
| - Query chat interface (separated AI summary & excerpts)  |
| - PDF export trigger & disclaimer banner                  |
+-----------------------------+-----------------------------+
                              | REST / JSON (JWT Auth)
                              v
+-----------------------------------------------------------+
|                   Express App Backend                     |
| - Authentication & RBAC (doctor, admin)                   |
| - Patient & Document metadata CRUD                        |
| - File upload handling (persists to local storage)        |
| - Query proxy to AI Service                               |
| - Audit logging (user_id, action, query_text, timestamp)  |
| - Query result PDF export                                 |
+--------------+------------------------------+-------------+
               | HTTP                         | SQL
               v                              v
+-----------------------------+   +-------------------------+
|     FastAPI AI Service      |   |  PostgreSQL + pgvector  |
| - Ingestion (PDF & OCR)     |   | - users                 |
| - Page/section chunking     |   | - patients              |
| - Local embeddings          |   | - documents             |
| - Guardrail refusal engine  |   | - chunks (vector index) |
| - Cosine top-k retrieval    |   | - audit_log             |
| - Grounded generation (LLM) |   +-------------------------+
| - Sentence citation parser  |
+-----------------------------+
```

## Guardrail Mechanics

1. **Input Guardrail (Refusal Engine)**:
   - Detects intent for diagnosis, prescription, dosage recommendations, treatment plans, or prognosis.
   - Triggers before retrieval to conserve resources and guarantee safety.
   - Standard refusal message: *"MediQuery is a clinical history retrieval assistant only. It does not provide diagnoses, treatment recommendations, prescriptions, or prognosis. Please consult a qualified clinician."*

2. **Scoped Retrieval**:
   - Every vector similarity query strictly filters by `patient_id`.
   - Optional temporal filtering via `doc_date` bounds (`from` and `to`).

3. **Citation-Grounded Generation & Post-Processing**:
   - Generation prompt mandates strictly answering from context with `[doc_id:page]` tags.
   - If evidence is absent, returns `"Not found in the available records."`
   - Post-processor verifies each sentence in the answer. Any sentence lacking a valid `[doc_id:page]` citation is pruned.
   - Matched excerpts are returned verbatim alongside the AI summary for transparent side-by-side verification.
