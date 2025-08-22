"""
Utility functions for managing Python import paths.
"""
import os
import sys
from pathlib import Path

def setup_python_path():
    """
    Add the backend directory to the Python path if it's not already there.
    This allows for consistent absolute imports across the project.
    """
    # Get the absolute path to the backend directory
    backend_dir = str(Path(__file__).parent.parent.parent.absolute())
    
    # Add it to the Python path if not already there
    if backend_dir not in sys.path:
        sys.path.insert(0, backend_dir)
    
    return backend_dir
