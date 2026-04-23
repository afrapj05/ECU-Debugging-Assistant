import asyncio
import json
import logging
import uuid
import random
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .simulator import CANSimulator
from .ml_engine import MLEngine
from .llm_client import LLMClient
import os

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────
# CONFIGURATION
# ─────────────────────────────────────────────────────
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.getenv("DATASET_PATH", os.path.join(ROOT_DIR, "data", "DoS_dataset.csv"))
ASSETS_PATH  = os.getenv("ASSETS_PATH", os.path.join(ROOT_DIR, "frontend", "public", "assets"))

# Maps raw CAN ID hex strings → human-readable ECU system names
ID_MAPPING = {
    "0316": "Transmission Control Module",
    "018f": "Engine Control Unit (ECU)",
    "0260": "Anti-lock Braking System (ABS)",
    "02a0": "Electronic Stability Control (ESC)",
    "0329": "Electric Power Steering (EPS)",
    "0430": "Wheel Speed Sensor Hub",
    "0440": "Parking Assist / Ultrasonic",
    "0545": "OBD-II Diagnostic Gateway",
    "0200": "Airbag Control Module",
    "0100": "Body Control Module (BCM)",
    "0150": "Climate Control Unit",
    "0380": "Fuel Injection Controller",
}

# Maps dataset Label column values → human-readable attack type
ATTACK_TYPE_MAP = {
    "R":  "Normal Traffic",
    "T":  "DoS Flooding Attack",
    "F":  "Fuzzy (Random) Attack",
    "S":  "Spoofing Attack",
    "G":  "Gear Spoofing",
    "RPM":"RPM Spoofing",
}

# ─────────────────────────────────────────────────────
# APP SETUP
# ─────────────────────────────────────────────────────
app = FastAPI(title="AutoSentinel AI — ECU Debugging API")

# CORS MUST come before static mounts
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve AI-generated images as static assets
if os.path.exists(ASSETS_PATH):
    app.mount("/assets", StaticFiles(directory=ASSETS_PATH), name="assets")

# ─────────────────────────────────────────────────────
# GLOBAL SINGLETONS
# ─────────────────────────────────────────────────────
ml_engine  = MLEngine()
llm_client = LLMClient()
simulator  = CANSimulator(DATASET_PATH)
active_websockets: list[WebSocket] = []

# ─────────────────────────────────────────────────────
# STARTUP: TRAIN MODEL
# ─────────────────────────────────────────────────────
@app.on_event("startup")
async def train_model_on_startup():
    logger.info("Initialising ML model on startup…")
    sample_data = []
    try:
        bootstrap = CANSimulator(DATASET_PATH)
        for msg in bootstrap.stream_data(speed_factor=9999):
            if msg and msg.get("label") == "R":
                sample_data.append(msg)
            if len(sample_data) >= 5000:
                break
        ml_engine.train(sample_data)
    except Exception as e:
        logger.error(f"Model pre-training failed: {e}")

# ─────────────────────────────────────────────────────
# BACKGROUND BROADCASTER
# ─────────────────────────────────────────────────────
async def broadcast_can_data():
    msg_counter = 0
    try:
        for msg in simulator.stream_data(speed_factor=1.0):
            if msg is None:
                continue

            msg_counter += 1
            label = msg.get("label", "R")

            # ── ML Prediction ──────────────────────────────
            prediction = ml_engine.predict(msg)
            is_anomaly = (prediction == -1)

            # ── Enrich payload ─────────────────────────────
            msg["msg_id"]      = str(uuid.uuid4())          # unique key for React
            msg["system_name"] = ID_MAPPING.get(msg["can_id"], "Unknown ECU")
            msg["attack_type"] = ATTACK_TYPE_MAP.get(label.strip(), f"Unknown ({label})")
            msg["is_anomaly"]  = is_anomaly

            # ── Severity ───────────────────────────────────
            if is_anomaly:
                if label.strip() == "T":
                    msg["severity"] = "CRITICAL"
                elif label.strip() in ("F", "S", "G", "RPM"):
                    msg["severity"] = "HIGH"
                else:
                    msg["severity"] = "WARNING"
            else:
                msg["severity"] = "SAFE"

            # ── Compute basic signal stats ──────────────────
            try:
                byte_vals = [int(b, 16) for b in msg["data"] if b]
                msg["byte_entropy"] = round(sum(byte_vals) / max(len(byte_vals), 1), 2)
                msg["max_byte"]     = max(byte_vals) if byte_vals else 0
            except Exception:
                msg["byte_entropy"] = 0
                msg["max_byte"]     = 0

            # ── Broadcast ──────────────────────────────────
            payload = json.dumps(msg)
            dead = []
            for ws in active_websockets:
                try:
                    await ws.send_text(payload)
                except Exception:
                    dead.append(ws)
            for ws in dead:
                if ws in active_websockets:
                    active_websockets.remove(ws)

            await asyncio.sleep(0.015)

    except Exception as e:
        logger.error(f"Broadcaster error: {e}")

@app.on_event("startup")
async def start_broadcaster():
    asyncio.create_task(broadcast_can_data())

# ─────────────────────────────────────────────────────
# WEBSOCKET ENDPOINT  (fixed: ping loop instead of blocking receive)
# ─────────────────────────────────────────────────────
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_websockets.append(websocket)
    try:
        while True:
            # Keep alive — don't block with receive_text()
            await asyncio.sleep(30)
    except (WebSocketDisconnect, asyncio.CancelledError):
        pass
    finally:
        if websocket in active_websockets:
            active_websockets.remove(websocket)

# ─────────────────────────────────────────────────────
# AI EXPLANATION ENDPOINT
# ─────────────────────────────────────────────────────
@app.get("/explain/{can_id}")
async def explain_can_id(
    can_id:      str,
    data:        str      = "",
    attack_type: str      = "Unknown",
    system_name: str      = "Unknown ECU",
    severity:    str      = "WARNING",
    byte_entropy:float    = 0.0,
    max_byte:    int      = 0,
):
    explanation = await asyncio.to_thread(
        llm_client.explain_anomaly,
        can_id, data.split(","), attack_type, system_name, severity, byte_entropy, max_byte
    )
    return {"explanation": explanation}

# ─────────────────────────────────────────────────────
# STATUS ENDPOINT
# ─────────────────────────────────────────────────────
@app.get("/status")
async def get_status():
    return {
        "system": "online",
        "ml_trained": ml_engine.is_trained,
        "dataset": os.path.basename(DATASET_PATH),
        "clients_connected": len(active_websockets),
    }
