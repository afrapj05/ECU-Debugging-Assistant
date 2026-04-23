# AutoSentinel AI — ECU Debugging Assistant

AutoSentinel AI is a modern, AI-powered automotive ECU debugging dashboard designed to analyze Controller Area Network (CAN) bus data in real time. It uses a Machine Learning engine to detect anomalies (such as DoS, Spoofing, or Fuzzy attacks) and leverages an LLM to generate rich, context-aware diagnostic explanations for non-technical users.

## Project Structure

```
.
├── backend/            # FastAPI backend, ML Engine, LLM Client, and CAN Simulator
├── frontend/           # Vite + React Dashboard for real-time visualization
├── data/               # Directory for storing CAN bus datasets (e.g., DoS_dataset.csv)
├── run_backend.py      # Entry point script for the backend server
└── README.md           # Project documentation
```

## Prerequisites

- **Python 3.10+** (for the backend)
- **Node.js 18+** (for the frontend)

## 1. Setup the Backend

1. **Install dependencies:**
   Navigate to the project root and install the required Python packages (we recommend using a virtual environment).

   ```bash
   pip install -r backend/requirements.txt
   ```

2. **Prepare the Dataset:**
   The CAN simulator requires a dataset file (e.g., `DoS_dataset.csv`). Place your dataset into the `data/` directory.

   *Note: If your dataset has a different name, you can update the `DATASET_PATH` environment variable or modify `backend/main.py` directly.*

3. **Run the Backend Server:**
   You can run the backend server using the provided `run_backend.py` script.

   ```bash
   python run_backend.py
   ```

   The backend will start at `http://localhost:8000` and automatically begin training the ML model and streaming CAN data via WebSockets.

## 2. Setup the Frontend

1. **Install Node dependencies:**
   Navigate to the `frontend` folder and run:

   ```bash
   cd frontend
   npm install
   ```

2. **Run the Frontend Development Server:**
   
   ```bash
   npm run dev
   ```

   The frontend dashboard will be accessible at `http://localhost:5173`.

## Architecture Overview

- **Real-Time CAN Simulation:** `simulator.py` streams data from the provided CSV file to replicate live CAN bus traffic.
- **Machine Learning Engine:** `ml_engine.py` is an Isolation Forest-based anomaly detector. It pre-trains on regular traffic upon startup to flag malicious patterns in real time.
- **LLM Diagnostic Client:** `llm_client.py` uses Gemini (via an abstraction) to interpret anomalous CAN payloads into simple, actionable reports.
- **WebSocket Broadcaster:** `main.py` pushes real-time telemetry and anomaly alerts to the React frontend, ensuring the dashboard is always live.
- **React Dashboard:** A visually engaging, responsive interface with a dark-mode theme, glassmorphism, and live charts, giving mechanics or engineers instant visibility into vehicle health.

## Contributing
Ensure that any new environment variables or configuration files are properly ignored in `.gitignore` and do not commit sensitive keys to the repository.
