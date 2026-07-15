from fastapi import APIRouter
from fastapi import WebSocket
from fastapi import WebSocketDisconnect

from app.websocket.manager import manager

router = APIRouter()


@router.websocket("/ws/live")
async def websocket_endpoint(
    websocket: WebSocket
):

    await manager.connect(websocket)

    try:

        while True:

            # Wait for any message from client
            data = await websocket.receive_text()

            print("Received:", data)

            # Reply only to that client
            await manager.send_personal_message(
                f"Server Received: {data}",
                websocket
            )

    except WebSocketDisconnect:

        manager.disconnect(websocket)