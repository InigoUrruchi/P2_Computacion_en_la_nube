from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException
from common.schemas import ReciveIotMessage
from common.models import Iot
from common.repositories import add_one

def receive_iot_message_service(item: ReciveIotMessage, db: Session) -> Iot:
    """
    Almacena un mensaje IoT en la base de datos.
    """
    # Crear instancia del modelo SQLAlchemy
    db_iot_message = Iot(
        message = item.message
    )

    try:
        response_data = add_one(db_iot_message, db)
        return response_data
    except IntegrityError:
        raise HTTPException(status_code=400, detail="Error al almacenar el mensaje IoT")

def get_iot_messages_service(limit: int, db: Session) -> list[Iot]:
    """
    Obtiene mensajes IoT almacenados en la base de datos.
    """
    messages = db.query(Iot).limit(limit).all()
    return messages