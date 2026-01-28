from mqtt_client import mqtt_client
from threading import Thread

def main():
    #Instanciar clases
    client_mqtt = mqtt_client()
    #Incializar hilos
    thread_mqtt = Thread(target=client_mqtt.loop_forever, daemon= True)
    
    #Iniciar hilos
    thread_mqtt.start()

    try:
        thread_mqtt.join()  # Espera a que el thread termine (nunca lo hará)
    except KeyboardInterrupt:
        print("Deteniendo...")

if __name__ == "__main__":
    main()