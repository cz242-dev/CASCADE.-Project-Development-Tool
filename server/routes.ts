import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertProjectSchema, insertCascadeItemSchema, updateCascadeItemSchema, insertUserSchema, insertTeamSchema, insertTeamMemberSchema } from "@shared/schema";
import { z } from "zod";
import { realtimeService } from "./services/realtime-service";
import { analyticsService } from "./services/analytics-service";
import { integrationsService } from "./services/integrations-service";
import { aiInsightsService } from "./services/ai-insights-service";
import crypto from "crypto";
import session from "express-session";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Configure session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));
  
  // Set up WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const projectId = url.searchParams.get('projectId');
    const userId = url.searchParams.get('userId') || 'anonymous';
    
    if (projectId) {
      const clientId = `${userId}_${Date.now()}`;
      realtimeService.addClient(clientId, ws, projectId, userId);
      
      ws.send(JSON.stringify({
        type: 'connection_established',
        clientId,
        connectedUsers: realtimeService.getConnectedUsers(projectId)
      }));
    }
  });
  // Projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const projectData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(projectData);
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid project data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const projectData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, projectData);
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid project data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      await storage.deleteProject(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // Cascade Items
  app.get("/api/projects/:projectId/items", async (req, res) => {
    try {
      const items = await storage.getProjectItems(req.params.projectId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching project items:", error);
      res.status(500).json({ error: "Failed to fetch project items" });
    }
  });

  app.get("/api/projects/:projectId/items/level/:level", async (req, res) => {
    try {
      const level = parseInt(req.params.level);
      if (isNaN(level) || level < 1 || level > 15) {
        return res.status(400).json({ error: "Invalid level. Must be between 1 and 15." });
      }
      const items = await storage.getItemsByLevel(req.params.projectId, level);
      res.json(items);
    } catch (error) {
      console.error("Error fetching items by level:", error);
      res.status(500).json({ error: "Failed to fetch items by level" });
    }
  });

  app.get("/api/items/:id", async (req, res) => {
    try {
      const item = await storage.getItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching item:", error);
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  app.post("/api/items", async (req, res) => {
    try {
      const itemData = insertCascadeItemSchema.parse(req.body);
      const item = await storage.createItem(itemData);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating item:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create item" });
    }
  });

  app.put("/api/items/:id", async (req, res) => {
    try {
      const itemData = updateCascadeItemSchema.parse(req.body);
      const item = await storage.updateItem(req.params.id, itemData);
      res.json(item);
    } catch (error) {
      console.error("Error updating item:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update item" });
    }
  });

  app.delete("/api/items/:id", async (req, res) => {
    try {
      await storage.deleteItem(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting item:", error);
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  app.get("/api/items/:id/children", async (req, res) => {
    try {
      const children = await storage.getItemChildren(req.params.id);
      res.json(children);
    } catch (error) {
      console.error("Error fetching item children:", error);
      res.status(500).json({ error: "Failed to fetch item children" });
    }
  });

  // Analytics endpoints
  app.get("/api/projects/:id/analytics", async (req, res) => {
    try {
      const dashboardData = await analyticsService.generateDashboardData(req.params.id);
      res.json(dashboardData);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.get("/api/projects/:id/health", async (req, res) => {
    try {
      const health = await analyticsService.calculateProjectHealth(req.params.id);
      res.json(health);
    } catch (error) {
      console.error("Error calculating health:", error);
      res.status(500).json({ error: "Failed to calculate project health" });
    }
  });

  // AI Insights endpoints
  app.get("/api/projects/:id/insights", async (req, res) => {
    try {
      const insights = await aiInsightsService.generateProjectInsights(req.params.id);
      res.json(insights);
    } catch (error) {
      console.error("Error generating insights:", error);
      res.status(500).json({ error: "Failed to generate insights" });
    }
  });

  app.get("/api/projects/:id/insights/weekly-report", async (req, res) => {
    try {
      const report = await aiInsightsService.generateWeeklyReport(req.params.id);
      res.json(report);
    } catch (error) {
      console.error("Error generating weekly report:", error);
      res.status(500).json({ error: "Failed to generate weekly report" });
    }
  });

  // AI Generation endpoint
  app.post("/api/ai/generate-item", async (req, res) => {
    try {
      const { prompt, level, levelConfig, projectId } = req.body;
      
      if (!prompt || !level || !projectId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Mock AI generation - in real implementation, this would call an AI service
      const generatedItem = {
        title: `Generated ${levelConfig?.name || "Objective"} from prompt`,
        description: `AI-generated description based on: ${prompt}`,
        status: "not_started",
        priority: "medium",
        level: level,
        levelConfig: levelConfig,
        projectId: projectId,
        estimatedHours: Math.floor(Math.random() * 40) + 8,
        tags: ["ai-generated"],
        acceptanceCriteria: [
          "Acceptance criteria will be defined based on the generated objective",
          "Key performance indicators should be measurable",
          "Success criteria should align with project goals"
        ]
      };

      // Add some context-specific generation
      if (prompt.toLowerCase().includes("marketing")) {
        generatedItem.tags.push("marketing", "campaign");
        generatedItem.acceptanceCriteria.push("Increase brand awareness by 15%");
      } else if (prompt.toLowerCase().includes("development")) {
        generatedItem.tags.push("development", "feature");
        generatedItem.acceptanceCriteria.push("Code coverage should be >80%");
      } else if (prompt.toLowerCase().includes("design")) {
        generatedItem.tags.push("design", "ui/ux");
        generatedItem.acceptanceCriteria.push("Design should pass usability testing");
      }

      res.json(generatedItem);
    } catch (error) {
      console.error("Error generating item:", error);
      res.status(500).json({ error: "Failed to generate item" });
    }
  });

  // Integrations endpoints
  app.get("/api/projects/:id/integrations", async (req, res) => {
    try {
      const integrations = await integrationsService.getProjectIntegrations(req.params.id);
      res.json(integrations);
    } catch (error) {
      console.error("Error fetching integrations:", error);
      res.status(500).json({ error: "Failed to fetch integrations" });
    }
  });

  app.post("/api/projects/:id/integrations", async (req, res) => {
    try {
      const { type, config } = req.body;
      const integration = await integrationsService.createIntegration(req.params.id, type, config);
      res.status(201).json(integration);
    } catch (error) {
      console.error("Error creating integration:", error);
      res.status(500).json({ error: "Failed to create integration" });
    }
  });

  app.post("/api/projects/:id/integrations/sync/:type", async (req, res) => {
    try {
      const { type } = req.params;
      switch (type) {
        case 'github':
          await integrationsService.syncWithGitHub(req.params.id);
          break;
        case 'jira':
          await integrationsService.syncWithJira(req.params.id);
          break;
        default:
          return res.status(400).json({ error: "Unsupported integration type" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error syncing integration:", error);
      res.status(500).json({ error: "Failed to sync integration" });
    }
  });

  // Real-time collaboration endpoints
  app.get("/api/projects/:id/connected-users", async (req, res) => {
    try {
      const users = realtimeService.getConnectedUsers(req.params.id);
      res.json(users);
    } catch (error) {
      console.error("Error fetching connected users:", error);
      res.status(500).json({ error: "Failed to fetch connected users" });
    }
  });

  // Authentication routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Check if email already exists
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = crypto.createHash('sha256').update(userData.password).digest('hex');
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      // Create session
      (req as any).session.userId = user.id;
      (req as any).session.username = user.username;
      
      res.status(201).json({ 
        id: user.id, 
        username: user.username,
        message: "User created successfully"
      });
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid user data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
      const isValidPassword = hashedPassword === user.password;
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      // Create session
      (req as any).session.userId = user.id;
      (req as any).session.username = user.username;
      
      res.json({ 
        id: user.id, 
        username: user.username,
        message: "Logged in successfully"
      });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    (req as any).session.destroy((err: any) => {
      if (err) {
        console.error("Error logging out:", err);
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!(req as any).session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    
    res.json({
      id: (req as any).session.userId,
      username: (req as any).session.username
    });
  });

  // User endpoints
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Team endpoints
  app.get("/api/projects/:projectId/teams", async (req, res) => {
    try {
      const teams = await storage.getProjectTeams(req.params.projectId);
      res.json(teams);
    } catch (error) {
      console.error("Error fetching teams:", error);
      res.status(500).json({ error: "Failed to fetch teams" });
    }
  });

  app.post("/api/teams", async (req, res) => {
    try {
      const teamData = insertTeamSchema.parse(req.body);
      const team = await storage.createTeam(teamData);
      res.status(201).json(team);
    } catch (error) {
      console.error("Error creating team:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid team data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create team" });
    }
  });

  app.put("/api/teams/:id", async (req, res) => {
    try {
      const teamData = insertTeamSchema.partial().parse(req.body);
      const team = await storage.updateTeam(req.params.id, teamData);
      res.json(team);
    } catch (error) {
      console.error("Error updating team:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid team data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update team" });
    }
  });

  app.delete("/api/teams/:id", async (req, res) => {
    try {
      await storage.deleteTeam(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting team:", error);
      res.status(500).json({ error: "Failed to delete team" });
    }
  });

  // Team Member endpoints
  app.get("/api/teams/:teamId/members", async (req, res) => {
    try {
      const members = await storage.getTeamMembers(req.params.teamId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  app.post("/api/teams/:teamId/members", async (req, res) => {
    try {
      const memberData = insertTeamMemberSchema.parse({ ...req.body, teamId: req.params.teamId });
      const member = await storage.createTeamMember(memberData);
      res.status(201).json(member);
    } catch (error) {
      console.error("Error creating team member:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid member data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create team member" });
    }
  });

  app.put("/api/teams/:teamId/members/:userId", async (req, res) => {
    try {
      const memberData = insertTeamMemberSchema.partial().parse(req.body);
      const member = await storage.updateTeamMember(req.params.teamId, req.params.userId, memberData);
      res.json(member);
    } catch (error) {
      console.error("Error updating team member:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid member data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update team member" });
    }
  });

  app.delete("/api/teams/:teamId/members/:userId", async (req, res) => {
    try {
      await storage.removeTeamMember(req.params.teamId, req.params.userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing team member:", error);
      res.status(500).json({ error: "Failed to remove team member" });
    }
  });

  // AI Generation endpoint
  app.post("/api/ai/generate-item", async (req, res) => {
    try {
      const { prompt, level, levelConfig, projectId } = req.body;
      
      if (!prompt || !level || !projectId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const generatedData = await aiInsightsService.generateItemContent({
        prompt,
        level: parseInt(level),
        levelConfig,
        projectId
      });
      
      res.json(generatedData);
    } catch (error) {
      console.error("Error generating item with AI:", error);
      res.status(500).json({ error: "Failed to generate item content" });
    }
  });

  return httpServer;
}
