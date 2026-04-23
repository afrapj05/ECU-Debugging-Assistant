import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MLEngine:
    def __init__(self):
        self.model = IsolationForest(contamination=0.01, random_state=42)
        self.is_trained = False

    def preprocess_msg(self, msg):
        """
        Converts a CAN message dictionary into a feature vector.
        Expected msg format: {
            'can_id': '0316',
            'dlc': 8,
            'data': ['05', '21', '68', '09', '21', '21', '00', '6f']
        }
        """
        try:
            can_id_int = int(msg['can_id'], 16)
            # Safely parse only valid hex bytes, skip labels like 'R'
            data_bytes = []
            for b in msg['data']:
                try:
                    val = b.strip()
                    if val and len(val) <= 2:
                        data_bytes.append(int(val, 16))
                except (ValueError, AttributeError):
                    pass
            # Pad data if DLC < 8
            if len(data_bytes) < 8:
                data_bytes += [0] * (8 - len(data_bytes))
            
            return [can_id_int] + data_bytes
        except Exception as e:
            logger.error(f"Error preprocessing message: {e}")
            return None

    def train(self, data_list):
        """
        Trains the Isolation Forest model on a list of normal CAN messages.
        """
        logger.info(f"Training ML model with {len(data_list)} samples...")
        features = []
        for msg in data_list:
            feat = self.preprocess_msg(msg)
            if feat:
                features.append(feat)
        
        if features:
            self.model.fit(features)
            self.is_trained = True
            logger.info("Model training complete.")
        else:
            logger.warning("No valid features found for training.")

    def predict(self, msg):
        """
        Predicts if a message is an anomaly.
        Returns: 1 for normal, -1 for anomaly.
        """
        if not self.is_trained:
            return 1 # Assume normal if not trained
        
        feat = self.preprocess_msg(msg)
        if feat:
            score = self.model.predict([feat])[0]
            return int(score)
        return 1
