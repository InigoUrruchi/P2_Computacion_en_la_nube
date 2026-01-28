import json
import paho.mqtt.client as mqtt
from datetime import datetime
from sensor_data import SaveSensorData
from threading import Thread

class mqtt_client(mqtt.Client):

    def __init__(self):
        super().__init__()
        # Configuración del cliente MQTT
        self.BROKER = "broker.emqx.io"  # Cambia esto por tu broker MQTT
        self.PORT = 1883  # Puerto del broker MQTT
        self.TOPICS = ["sensor/data/sen55", "sensor/data/gas_sensor"]  # Temas a los que se suscribirá el cliente

        self.sensor_data_saver = SaveSensorData()
        thread_S3 = Thread(target=self.sensor_data_saver.upload_CSV_to_S3)
        thread_S3.start()

    # Callback cuando se establece la conexión con el broker
    def on_connect(self,client, userdata, flags, rc):
        if rc == 0:
            print("Conexión exitosa al broker MQTT")
            # Suscribirse a los temas
            for topic in self.TOPICS:
                self.client.subscribe(topic)
                print(f"Suscrito al tema '{topic}'")
        else:
            print(f"Error de conexión, código: {rc}")

    # Callback cuando se recibe un mensaje en los temas suscritos
    def on_message(self,client, userdata, msg):
        print(f"Mensaje recibido en el tema '{msg.topic}':")
        print(msg.payload.decode("utf-8"))

        try:
            # Decodificar y convertir el mensaje de JSON a diccionario
            payload = json.loads(msg.payload.decode("utf-8"))
            data = json.dumps(payload, indent=4) # Mostrar el mensaje formateado
            if self.sensor_data_saver:
                self.sensor_data_saver.add_data(payload)
            print(f"Data en mqtt_client: {data}")
            
        except json.JSONDecodeError as e:
            print(f"Error decodificando JSON: {e}")

    # Bucle principal para mantener la conexión y escuchar mensajes    
    def loop_forever(self):
        # Crear un cliente MQTT
        self.client = mqtt.Client()

        # Asignar las funciones de callback
        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message

        # Conectar al broker MQTT
        self.client.connect(self.BROKER, self.PORT, 60)

        # Bucle principal para mantener la conexión y escuchar mensajes
        print("Esperando mensajes... Presiona Ctrl+C para salir")
        try:
            self.client.loop_forever()  # Mantener el cliente en ejecución
        except KeyboardInterrupt:
            print("Desconectando del broker...")
            self.client.disconnect()
