
from langchain_community.llms import Ollama


from langchain.prompts import PromptTemplate

from langchain.chains import RetrievalQA


from langchain.memory import ConversationBufferWindowMemory

from typing import Dict, List, Tuple, Optional
from langchain.schema import Document
import logging
import os

from app.rag.vectorstore import load_vectorstore, similarity_search

logger = logging.getLogger(__name__)


_session_memories: Dict[str, ConversationBufferWindowMemory] = {}


def get_llm() -> Ollama:
    
    model_name = os.getenv("LLM_MODEL", "llama3.2")
    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    
    logger.info(f"Creating Ollama LLM: {model_name} at {base_url}")
    
    llm = Ollama(
        model=model_name,
        base_url=base_url,
        temperature=0,       # Deterministic: good for factual Q&A
        num_ctx=4096,        # 4K token context window
    )
    
    return llm


def get_or_create_memory(session_id: str) -> ConversationBufferWindowMemory:
   
    if session_id not in _session_memories:
        logger.info(f"Creating new memory for session: {session_id}")
        _session_memories[session_id] = ConversationBufferWindowMemory(
            k=5,                              # Keep last 5 exchanges
            memory_key="chat_history",        # Key in the prompt template
            return_messages=False             # Return as string, not message objects
        )
    
    return _session_memories[session_id]



RAG_PROMPT_TEMPLATE = """You are an expert document analyst. Your job is to answer questions based on the provided document context.

INSTRUCTIONS:
- Answer based on the context provided below
- If the context contains partial information, use what is available and say what you could find
- If asked to summarize, summarize ALL the context chunks provided
- Be detailed and thorough in your response
- Do NOT say you lack information if context chunks are provided — work with what you have
- Format your answer clearly with bullet points or sections when appropriate

Context from uploaded documents:
{context}

Question: {question}

Detailed Answer:"""


def answer_question(
    question: str,
    session_id: str = "default",
    k: Optional[int] = None
) -> Tuple[str, List[Document]]:
   
    
  
    retrieval_k = k or int(os.getenv("RETRIEVAL_K", 4))
    
    vectorstore = load_vectorstore()
    if vectorstore is None:
        raise ValueError("No documents have been uploaded yet. Please upload PDF files first.")
  
    retriever = vectorstore.as_retriever(
        search_type="similarity",
        search_kwargs={"k": retrieval_k}
    )
    
   
    llm = get_llm()
    
  
    prompt = PromptTemplate.from_template(RAG_PROMPT_TEMPLATE)
    
    
    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        return_source_documents=True,
        chain_type_kwargs={"prompt": prompt}
    )
    
    logger.info(f"Running RAG chain for question: '{question[:50]}...'")
    
 
    result = qa_chain({"query": question})
    
    answer = result.get("result", "I could not generate an answer.")
    source_docs = result.get("source_documents", [])
    
    logger.info(f"Answer generated: {answer[:100]}...")
    logger.info(f"Used {len(source_docs)} source documents")
    
    memory = get_or_create_memory(session_id)
    memory.save_context(
        {"input": question},
        {"output": answer}
    )
    
    return answer, source_docs


def clear_session(session_id: str) -> None:
    
    if session_id in _session_memories:
        del _session_memories[session_id]
        logger.info(f"Cleared session memory: {session_id}")