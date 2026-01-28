from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .service import *
from common.database import get_db
from typing import Optional

router = APIRouter(
    tags=["iot_messages"],
)

@router.post("/iot/messages/")
async def receive_iot_message(item: ReciveIotMessage, db: Session = Depends(get_db)):
    """
    Endpoint para recibir mensajes IoT y almacenarlos en la base de datos.
    """
    receive_iot_message_service(item, db)
    return {"status": "Message received"}

@router.get("/iot/messages/")
async def get_iot_messages(limit: int = 10, db: Session = Depends(get_db)):
    """
    Endpoint para obtener mensajes IoT almacenados en la base de datos.
    """
    messages = get_iot_messages_service(limit, db)
    return messages