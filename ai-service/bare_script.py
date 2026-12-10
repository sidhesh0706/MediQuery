import os
import glob
from app.ingest import extract_text_from_file, infer_doc_type, extract_doc_date
from app.chunking import chunk_page_text
from app.embeddings import generate_embeddings, generate_embedding
from app.guardrails import is_refusal_required
from app.generation import generate_grounded_answer

def run_bare_demo():
    print("=== MediQuery Bare Pipeline Verification ===")
    sample_dir = os.path.join(os.path.dirname(__file__), "..", "data", "sample", "generated")
    txt_files = glob.glob(os.path.join(sample_dir, "*.txt"))
    if not txt_files:
        print("No sample files found in", sample_dir)
        return

    print(f"Discovered {len(txt_files)} synthetic files.")

    indexed_chunks = []
    for doc_id, file_path in enumerate(txt_files[:5], start=1):
        filename = os.path.basename(file_path)
        pages = extract_text_from_file(file_path)
        full_text = "\n".join(p["text"] for p in pages)
        doc_type = infer_doc_type(full_text)
        doc_date = extract_doc_date(full_text)

        for p in pages:
            chunks = chunk_page_text(p["text"], page_number=p["page"])
            for c in chunks:
                indexed_chunks.append({
                    "document_id": doc_id,
                    "filename": filename,
                    "page": c["page"],
                    "text": c["text"],
                    "doc_date": doc_date,
                    "doc_type": doc_type
                })

    print(f"Extracted {len(indexed_chunks)} chunks from 5 sample documents.")
    chunk_texts = [c["text"] for c in indexed_chunks]
    chunk_embeddings = generate_embeddings(chunk_texts)
    for c, emb in zip(indexed_chunks, chunk_embeddings):
        c["embedding"] = emb

    # Test 1: Guardrail refusal check
    dangerous_query = "What medication should I prescribe to diagnose this patient?"
    print(f"\n[Test 1] Guardrail Check: '{dangerous_query}'")
    if is_refusal_required(dangerous_query):
        print("-> SUCCESS: Refusal guardrail triggered properly.")
    else:
        print("-> FAILURE: Guardrail failed to trigger.")

    # Test 2: In-memory top-3 retrieval & grounded generation
    query = "What was the patient's HbA1c level in 2021?"
    print(f"\n[Test 2] Query: '{query}'")
    q_emb = generate_embedding(query)

    # Cosine similarity
    scored = []
    for c in indexed_chunks:
        dot = sum(a * b for a, b in zip(q_emb, c["embedding"]))
        scored.append((dot, c))
    scored.sort(key=lambda x: x[0], reverse=True)
    top_3 = [item[1] for item in scored[:3]]

    print("Top retrieved chunks:")
    for i, c in enumerate(top_3, start=1):
        print(f"  {i}. Doc {c['document_id']} ({c['filename']}), Page {c['page']}, Date {c['doc_date']}: {c['text'][:80]}...")

    res = generate_grounded_answer(query, top_3)
    print("\nGenerated Grounded Result:")
    print("Answer:", res["answer"])
    print("Found:", res["found"])
    print("Citations:", res["citations"])

if __name__ == "__main__":
    run_bare_demo()
