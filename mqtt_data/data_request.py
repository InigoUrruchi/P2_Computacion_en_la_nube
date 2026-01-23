import requests      
from datetime import datetime

class Requester():
    def __init__(self):
        print("Inicializando Requester")
        self.url = "http://web-api:8000/api/sensors/data"

        self.headers ={
        "accept": "application/json",
        "Content-Type": "application/json"
        }
        self.wait_for_api()
    
    def wait_for_api(self):
        print("Esperando a que FastAPI esté disponible...")

        while True:
            try:
                r = requests.get("http://web-api:8000/docs", timeout=2)
                if r.status_code == 200:
                    print("¡API de FastAPI está disponible!")
                    break  # ¡API lista, sal del loop!
            except:
                pass

    
    def add_data(self, payload):
        print(f"PAYLOAD: {payload}")
        json = {
        "timestamp": datetime.now().isoformat(),
        "data": payload
        }
        print(f"JSON: {json}")