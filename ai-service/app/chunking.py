from typing import List, Dict, Any

def chunk_page_text(
    text: str,
    page_number: int,
    max_words: int = 500,
    overlap_words: int = 50
) -> List[Dict[str, Any]]:
    words = text.split()
    if not words:
        return []
    
    if len(words) <= max_words:
        return [{
            "page": page_number,
            "text": text.strip(),
            "chunk_index": 0
        }]
    
    chunks = []
    step = max(1, max_words - overlap_words)
    chunk_idx = 0
    
    for i in range(0, len(words), step):
        chunk_words = words[i:i + max_words]
        chunk_str = " ".join(chunk_words).strip()
        if chunk_str:
            chunks.append({
                "page": page_number,
                "text": chunk_str,
                "chunk_index": chunk_idx
            })
            chunk_idx += 1
        if i + max_words >= len(words):
            break
            
    return chunks
