import csv
import time
import logging

logger = logging.getLogger(__name__)

class CANSimulator:
    def __init__(self, file_path):
        self.file_path = file_path
        self.is_running = False

    def stream_data(self, speed_factor=1.0):
        """
        Generator that yields CAN messages from the CSV file.
        speed_factor: controls the delay between messages.
        """
        try:
            with open(self.file_path, 'r') as f:
                reader = csv.reader(f)
                prev_timestamp = None
                
                for row in reader:
                    if not row: continue
                    
                    # Car Hacking Dataset format:
                    # Timestamp, CAN ID, DLC, D0, D1, D2, D3, D4, D5, D6, D7, Label
                    try:
                        timestamp = float(row[0])
                        can_id = row[1]
                        dlc = int(row[2])
                        data_bytes = row[3:11]
                        label = row[11] if len(row) > 11 else 'R'
                        
                        msg = {
                            'timestamp': timestamp,
                            'can_id': can_id,
                            'dlc': dlc,
                            'data': data_bytes,
                            'label': label
                        }

                        if prev_timestamp is not None:
                            delay = (timestamp - prev_timestamp) / speed_factor
                            if delay > 0:
                                time.sleep(min(delay, 0.1)) # Cap delay for responsiveness

                        yield msg
                        prev_timestamp = timestamp
                        
                    except Exception as e:
                        logger.error(f"Error parsing row {row}: {e}")
                        continue
        except FileNotFoundError:
            logger.error(f"Dataset file not found at {self.file_path}")
            yield None
