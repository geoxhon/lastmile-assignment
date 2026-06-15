import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { Server, WebSocket } from "ws";
import { DispatchEvent } from "./dispatch-event";

@WebSocketGateway({ path: "/ws" })
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationsGateway.name);

  @WebSocketServer()
  private server: Server;

  handleConnection(client: WebSocket): void {
    this.logger.log("Client connected");
  }

  handleDisconnect(client: WebSocket): void {
    this.logger.log("Client disconnected");
  }

  broadcast(event: DispatchEvent): void {
    if (!this.server) return;

    const message = JSON.stringify(event);

    this.server.clients.forEach((client) => {
      // 1 === WebSocket.OPEN
      if (client.readyState === 1) {
        client.send(message);
      }
    });
  }

  // convenience methods so callers don't construct envelopes by hand
  packageScanned(voucherId: string, driverId: number | null): void {
    this.broadcast({ type: "package.scanned", payload: { voucherId, driverId } });
  }

  packageCreated(voucherId: string, driverId: number | null): void {
    this.broadcast({ type: "package.created", payload: { voucherId, driverId } });
  }

  systemReset(): void {
    this.broadcast({ type: "system.reset", payload: {} });
  }
}