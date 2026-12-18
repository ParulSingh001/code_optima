import os
import sys

# Make `analyzers`, `routes`, `app` importable when pytest runs from any folder.
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
