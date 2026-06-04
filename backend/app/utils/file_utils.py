
import os
from pathlib import Path


import logging


logger = logging.getLogger(__name__)



ALLOWED_EXTENSIONS = {".pdf"}


MAX_FILE_SIZE_MB = 50
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024


def is_valid_pdf(filename: str) -> bool:
    
    suffix = Path(filename).suffix.lower()
    return suffix in ALLOWED_EXTENSIONS


def ensure_directory(path: str) -> Path:
    
    dir_path = Path(path)
    dir_path.mkdir(parents=True, exist_ok=True)
    logger.info(f"Ensured directory exists: {dir_path}")
    return dir_path


def get_file_size_mb(file_path: str) -> float:
    
    size_bytes = os.path.getsize(file_path)
    return size_bytes / (1024 * 1024)


def sanitize_filename(filename: str) -> str:
    
    # Replace spaces with underscores
    name = filename.replace(" ", "_")
    
    # Keep only safe characters
    safe_chars = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-")
    sanitized = "".join(c for c in name if c in safe_chars)
    
    logger.debug(f"Sanitized filename: {filename} → {sanitized}")
    return sanitized