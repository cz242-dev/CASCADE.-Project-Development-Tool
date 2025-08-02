import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Users, Wifi, WifiOff, Activity } from "lucide-react";

interface RealtimePanelProps {
  projectId: string;
  userId?: string;
}

interface ActivityEvent {
  type: 'activity' | 'cursor_position' | 'typing';
  senderId?: string;
  data: any;
  timestamp: string;
}

interface ConnectedUser {
  id: string;
  name: string;
  cursor?: { x: number; y: number; itemId?: string };
  isTyping?: boolean;
}

export function RealtimePanel({ projectId, userId = 'anonymous' }: RealtimePanelProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState<ConnectedUser[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityEvent[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  const { data: initialUsers } = useQuery({
    queryKey: ['/api/projects', projectId, 'connected-users'],
    enabled: !!projectId
  });

  useEffect(() => {
    if (!projectId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const hostname = window.location.hostname;
    const port = window.location.port || (protocol === "wss:" ? "443" : "80");
    const wsUrl = `${protocol}//${hostname}:${port}/ws?projectId=${projectId}&userId=${userId}`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        handleWebSocketMessage(message);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [projectId, userId]);

  const handleWebSocketMessage = (message: any) => {
    switch (message.type) {
      case 'connection_established':
        setConnectedUsers(message.connectedUsers.map((id: string) => ({
          id,
          name: id === 'anonymous' ? 'Anonymous User' : id
        })));
        break;

      case 'activity':
        setRecentActivity(prev => [...prev.slice(-9), message].slice(0, 10));
        // Invalidate relevant queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId] });
        break;

      case 'cursor_position':
        setConnectedUsers(prev => prev.map(user => 
          user.id === message.senderId 
            ? { ...user, cursor: message.data }
            : user
        ));
        break;

      case 'typing':
        setConnectedUsers(prev => prev.map(user => 
          user.id === message.senderId 
            ? { ...user, isTyping: message.data.isTyping }
            : user
        ));
        break;
    }
  };

  const sendMessage = (type: string, data: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, data }));
    }
  };

  const formatActivityMessage = (activity: ActivityEvent) => {
    const { data } = activity;
    switch (data.action) {
      case 'item_created':
        return `Created new item: ${data.itemTitle || 'Untitled'}`;
      case 'item_updated':
        return `Updated item: ${data.itemTitle || 'Untitled'}`;
      case 'item_completed':
        return `Completed item: ${data.itemTitle || 'Untitled'}`;
      case 'item_blocked':
        return `Blocked item: ${data.itemTitle || 'Untitled'}`;
      case 'item_deleted':
        return `Deleted item: ${data.itemTitle || 'Untitled'}`;
      default:
        return `${data.action || 'Unknown action'}`;
    }
  };

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            {isConnected ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-500" />
            )}
            Real-time Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Badge variant={isConnected ? "default" : "secondary"}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Badge>
        </CardContent>
      </Card>

      {/* Connected Users */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            Team Members ({connectedUsers.length})
          </CardTitle>
          <CardDescription>Currently viewing this project</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {connectedUsers.length > 0 ? (
              connectedUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{user.name}</span>
                  {user.isTyping && (
                    <Badge variant="outline" className="text-xs">
                      typing...
                    </Badge>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No other users online</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4" />
            Recent Activity
          </CardTitle>
          <CardDescription>Live updates from your team</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-32">
            <div className="space-y-2">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index}>
                    <div className="text-sm">
                      <span className="font-medium">
                        {activity.data.userId || 'Someone'}
                      </span>
                      <span className="text-muted-foreground ml-1">
                        {formatActivityMessage(activity)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </div>
                    {index < recentActivity.length - 1 && (
                      <Separator className="mt-2" />
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No recent activity</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

export const useRealtimeCollaboration = (projectId: string, userId: string) => {
  const wsRef = useRef<WebSocket | null>(null);

  const sendActivity = (action: string, itemId?: string, itemTitle?: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'activity',
        data: {
          projectId,
          userId,
          itemId,
          action,
          details: { itemTitle, timestamp: new Date().toISOString() }
        }
      }));
    }
  };

  const sendCursorPosition = (x: number, y: number, itemId?: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'cursor_position',
        data: { x, y, itemId }
      }));
    }
  };

  const sendTypingIndicator = (isTyping: boolean, itemId?: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        data: { isTyping, itemId }
      }));
    }
  };

  return {
    sendActivity,
    sendCursorPosition,
    sendTypingIndicator
  };
};