from typing import List, Dict, Any, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
from app.config import DATABASE_URL
from app.embeddings import generate_embedding

def retrieve_top_k(
    patient_id: int,
    question: str,
    from_date: Optional[str] = None,
    to_date: Optional[str] = None,
    top_k: int = 5
) -> List[Dict[str, Any]]:
    query_vector = generate_embedding(question)
    vector_str = "[" + ",".join(f"{x:.6f}" for x in query_vector) + "]"

    sql = """
        SELECT 
            c.id AS chunk_id,
            c.document_id,
            d.filename,
            c.page,
            c.text,
            c.doc_date,
            c.doc_type,
            1 - (c.embedding <=> %s::vector) AS similarity
        FROM chunks c
        JOIN documents d ON c.document_id = d.id
        WHERE c.patient_id = %s
    """
    params: List[Any] = [vector_str, patient_id]

    if from_date:
        sql += " AND c.doc_date >= %s"
        params.append(from_date)
    if to_date:
        sql += " AND c.doc_date <= %s"
        params.append(to_date)

    sql += " ORDER BY c.embedding <=> %s::vector LIMIT %s"
    params.extend([vector_str, top_k])

    conn = psycopg2.connect(DATABASE_URL)
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(sql, tuple(params))
            rows = cur.fetchall()
            return [dict(r) for r in rows]
    finally:
        conn.close()
