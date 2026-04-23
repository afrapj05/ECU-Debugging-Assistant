import sys
import os
import uvicorn

# Get absolute path to the project root
ROOT_DIR = os.path.abspath(os.path.dirname(__file__))
sys.path.insert(0, ROOT_DIR)

if __name__ == "__main__":
    from backend.main import app
    uvicorn.run(app, host="0.0.0.0", port=8000)
