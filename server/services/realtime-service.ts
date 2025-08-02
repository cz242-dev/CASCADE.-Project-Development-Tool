import { WebSocket } from "ws";
import { storage } from "../storage";
import { type ProjectActivity, type InsertActivity } from "@shared/schema";

interface ConnectedClient {
  ws: WebSocket;
  projectId: string;
  userId: string;
}

export class RealtimeService {
  private clients: Map<string, ConnectedClient> = new Map();

  constructor() {}

  addClient(clientId: string, ws: WebSocket, projectId: string, userId: string) {
    this.clients.set(clientId, { ws, projectId, userId });
    
    ws.on('close', () => {
      this.clients.delete(clientId);
    });

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        await this.handleClientMessage(clientId, message);
      } catch (error) {
        console.error('Error handling client message:', error);
      }
    });
  }

  private async handleClientMessage(clientId: string, message: any) {
    const client = this.clients.get(clientId);
    if (!client) return;

    switch (message.type) {
      case 'activity':
        await this.broadcastActivity(client.projectId, message.data);
        break;
      case 'cursor_position':
        this.broadcastCursorPosition(client.projectId, clientId, message.data);
        break;
      case 'typing':
        this.broadcastTyping(client.projectId, clientId, message.data);
        break;
    }
  }

  async broadcastActivity(projectId: string, activity: InsertActivity) {
    // Store activity in database
    try {
      await storage.createActivity(activity);
    } catch (error) {
      console.error('Failed to store activity:', error);
    }

    // Broadcast to all clients in the project
    const message = {
      type: 'activity',
      data: activity,
      timestamp: new Date().toISOString()
    };

    this.broadcastToProject(projectId, message);
  }

  broadcastCursorPosition(projectId: string, senderId: string, position: any) {
    const message = {
      type: 'cursor_position',
      senderId,
      data: position,
      timestamp: new Date().toISOString()
    };

    this.broadcastToProject(projectId, message, senderId);
  }

  broadcastTyping(projectId: string, senderId: string, typingData: any) {
    const message = {
      type: 'typing',
      senderId,
      data: typingData,
      timestamp: new Date().toISOString()
    };

    this.broadcastToProject(projectId, message, senderId);
  }

  private broadcastToProject(projectId: string, message: any, excludeId?: string) {
    this.clients.forEach((client, clientId) => {
      if (client.projectId === projectId && clientId !== excludeId) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(JSON.stringify(message));
        }
      }
    });
  }

  getConnectedUsers(projectId: string): string[] {
    const users = new Set<string>();
    this.clients.forEach((client) => {
      if (client.projectId === projectId) {
        users.add(client.userId);
      }
    });
    return Array.from(users);
  }

  async notifyItemChange(projectId: string, itemId: string, action: string, userId: string) {
    const activity: InsertActivity = {
      projectId,
      userId,
      itemId,
      action,
      details: { timestamp: new Date().toISOString() }
    };

    await this.broadcastActivity(projectId, activity);
  }

  async notifyProjectChange(projectId: string, action: string, userId: string) {
    const activity: InsertActivity = {
      projectId,
      userId,
      itemId: null,
      action,
      details: { timestamp: new Date().toISOString() }
    };

    await this.broadcastActivity(projectId, activity);
  }
}

export const realtimeService = new RealtimeService();