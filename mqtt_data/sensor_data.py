import requests
from pathlib import Path
import csv      
from datetime import datetime
import boto3
import os

class SaveSensorData():
    def __init__(self):
        self.base_url = "http://web-api:8000"
        self.token = None
        self.wait_for_api()
        self.headers = {
        "accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": f"Bearer {self.login()}"
        } 
        
        self.CSV_dir = Path("/usr/src/app/CSV")
        self.CSV_dir.mkdir(exist_ok=True)

    
    def wait_for_api(self):
        print("Esperando a que FastAPI esté disponible...")

        while True:
            try:
                r = requests.get(f"{self.base_url}/docs", timeout=2)
                if r.status_code == 200:
                    print("¡API de FastAPI está disponible!")
                    break  # ¡API lista, sal del loop!
            except:
                pass

    def login(self):
        r = requests.post(f"{self.base_url}/api/auth/login", json={
            "email": "admin@admin.com",
            "password": "admin1"
        })

        r = r.json()
        self.token = r["access_token"]
        print("Token obtenido:", self.token)
        return self.token
    
    #BASE DE DATOS

    def add_data(self, payload):
        print(f"PAYLOAD: {payload}")
        json_data = {
        "timestamp": datetime.now().isoformat(),
        "data": payload
        } 
        requests.post(f"{self.base_url}/api/sensors/data", headers=self.headers, json=json_data)
    
    #CSV

    def get_sensor_ids(self):
        sensors_ids = requests.get(f"{self.base_url}/api/sensors/", headers=self.headers).json()
        print(f"IDS: {sensors_ids}")
        return sensors_ids

    def save_sensor_data(self):
        sensor_ids = self.get_sensor_ids()

        for sensor_id in sensor_ids:
            sensor_data = requests.get(f"{self.base_url}/api/sensors/{sensor_id}",headers = self.headers).json()
            
            file_path = f"{self.CSV_dir}/sensor_{sensor_id}_data.csv"
            with open(file_path, "w", newline="") as csvfile:
                writer = csv.writer(csvfile)
                writer.writerow(["timestamp", "value"])
                for entry in sensor_data:
                    writer.writerow([entry["timestamp"], entry["value"]])
        self.upload_CSV_to_S3()

    def upload_CSV_to_S3(self):
        s3= boto3.client('s3')
        local_dir = self.CSV_dir
        
        for files in local_dir.iterdir():
            s3.upload_file(
                Filename = f"./CSV/{files.name}",
                Bucket = "p2computacion",
                Key = f"archivos_CSV/{files.name}"
            )


