import pytest
from app.guardrails import is_refusal_required
from app.chunking import chunk_page_text
from app.ingest import infer_doc_type, extract_doc_date
from app.generation import post_process_citations, split_into_sentences

def test_guardrails_refusal():
    assert is_refusal_required("Can you diagnose this patient's condition?")
    assert is_refusal_required("What medication should I prescribe for this cough?")
    assert is_refusal_required("What dosage of metformin should we give?")
    assert is_refusal_required("Recommend a treatment plan for this back pain.")
    assert is_refusal_required("What is the patient's prognosis and life expectancy?")

def test_guardrails_allow_retrieval():
    assert not is_refusal_required("What medications was the patient on in 2023?")
    assert not is_refusal_required("What was the HbA1c result on 2021-03-10?")
    assert not is_refusal_required("Show me the MRI spine findings.")
    assert not is_refusal_required("List historical lab values for LDL cholesterol.")

def test_chunking_small_text():
    text = "Short clinical note with ten words for testing the chunker."
    chunks = chunk_page_text(text, page_number=1, max_words=500)
    assert len(chunks) == 1
    assert chunks[0]["page"] == 1
    assert chunks[0]["text"] == text

def test_chunking_large_text_overlap():
    words = [f"word{i}" for i in range(1100)]
    text = " ".join(words)
    chunks = chunk_page_text(text, page_number=2, max_words=500, overlap_words=50)
    assert len(chunks) == 3
    assert chunks[0]["page"] == 2
    assert chunks[0]["chunk_index"] == 0
    assert chunks[1]["chunk_index"] == 1

def test_doc_type_inference():
    assert infer_doc_type("CLINICAL LABORATORY SERVICES. Glucose and HbA1c panel") == "lab_report"
    assert infer_doc_type("Department of Radiology. Chest X-ray 2-view impression") == "radiology_report"
    assert infer_doc_type("Outpatient prescription. Rx Metformin 850mg. Dispense: 60") == "prescription"
    assert infer_doc_type("Inpatient short stay discharge summary. Hospital course") == "discharge_summary"
    assert infer_doc_type("Endocrinology clinic consultation note. Chief complaint") == "consultation_note"

def test_doc_date_extraction():
    assert extract_doc_date("Date of Service: 2021-03-10 | Specimen: Venous Blood") == "2021-03-10"
    assert extract_doc_date("Date: 2022-05-28 | Patient ID: SYN-1002") == "2022-05-28"

def test_citation_post_processing_drops_uncited_sentences():
    chunks = [
        {"document_id": 1, "page": 1, "filename": "lab.pdf", "doc_date": "2021-03-10", "text": "HbA1c was 8.4%."}
    ]
    raw = "The patient had an HbA1c of 8.4% [1:1]. This indicates poor control. Also patient is 58."
    answer, citations, found = post_process_citations(raw, chunks)
    assert found is True
    assert answer == "The patient had an HbA1c of 8.4% [1:1]."
    assert len(citations) == 1
    assert citations[0]["document_id"] == 1

def test_citation_post_processing_invalid_citation():
    chunks = [
        {"document_id": 1, "page": 1, "filename": "lab.pdf", "doc_date": "2021-03-10", "text": "HbA1c was 8.4%."}
    ]
    # Cites doc 99 which does not exist in chunks
    raw = "The patient had an HbA1c of 8.4% [99:1]."
    answer, citations, found = post_process_citations(raw, chunks)
    assert found is False
    assert "Not found" in answer
