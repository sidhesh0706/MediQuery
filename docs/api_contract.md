# MediQuery API Contract

## Express Backend (Public API - JWT Authenticated)

### Auth
- `POST /auth/login`
  - Body: `{ "email": "doctor@hospital.org", "password": "password123" }`
  - Response: `{ "token": "jwt_token", "user": { "id": 1, "name": "Dr. Smith", "role": "doctor" } }`

### Patients & Documents
- `GET /patients`
  - Response: `[{ "id": 1, "display_id": "SYN-1001", "created_at": "..." }]`
- `POST /patients`
  - Body: `{ "display_id": "SYN-1002" }`
  - Response: `{ "id": 2, "display_id": "SYN-1002" }`
- `POST /patients/:id/documents`
  - Multipart/form-data: `file`, `doc_type` (optional), `doc_date` (optional)
  - Response: `{ "document_id": 10, "status": "processing", "filename": "discharge_summary.pdf" }`
- `GET /patients/:id/documents`
  - Response: `[{ "id": 10, "filename": "discharge_summary.pdf", "doc_type": "discharge_summary", "doc_date": "2023-04-12", "page_count": 2, "uploaded_at": "..." }]`
- `GET /patients/:id/timeline?from=2023-01-01&to=2023-12-31`
  - Response: `[{ "id": 10, "doc_date": "2023-04-12", "doc_type": "discharge_summary", "filename": "...", "page_count": 2 }]`
- `GET /documents/:id`
  - Response: File binary or metadata stream

### Query & Export
- `POST /patients/:id/query`
  - Body: `{ "question": "What medications was the patient on in 2023?", "from": "2023-01-01", "to": "2023-12-31" }`
  - Response:
    ```json
    {
      "answer": "The patient was prescribed Metformin 500mg daily [10:1].",
      "found": true,
      "refused": false,
      "citations": [
        { "document_id": 10, "filename": "prescription_2023.pdf", "date": "2023-04-12", "page": 1 }
      ],
      "excerpts": [
        { "document_id": 10, "page": 1, "date": "2023-04-12", "text": "Metformin 500mg daily PO with meals." }
      ]
    }
    ```
- `POST /patients/:id/export`
  - Body: `{ "query": "...", "response": { ... } }`
  - Response: PDF file stream (`application/pdf`)

---

## FastAPI AI Service (Internal API)

- `POST /ingest`
  - Body:
    ```json
    {
      "document_id": 10,
      "patient_id": 1,
      "path": "/data/uploads/patient_1_doc_10.pdf"
    }
    ```
  - Response: `{ "status": "success", "chunks_created": 3, "doc_type": "prescription", "doc_date": "2023-04-12" }`

- `POST /query`
  - Body:
    ```json
    {
      "patient_id": 1,
      "question": "What medications was the patient on in 2023?",
      "from_date": "2023-01-01",
      "to_date": "2023-12-31"
    }
    ```
  - Response:
    ```json
    {
      "answer": "string",
      "found": true,
      "refused": false,
      "citations": [
        { "document_id": 10, "filename": "...", "date": "2023-04-12", "page": 1 }
      ],
      "excerpts": [
        { "document_id": 10, "page": 1, "date": "2023-04-12", "text": "..." }
      ]
    }
    ```
