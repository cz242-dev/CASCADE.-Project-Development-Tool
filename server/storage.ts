import { 
  projects, 
  cascadeItems, 
  users,
  teams,
  teamMembers,
  type Project, 
  type InsertProject, 
  type CascadeItem, 
  type InsertCascadeItem,
  type User,
  type InsertUser,
  type Team,
  type InsertTeam,
  type TeamMember,
  type InsertTeamMember
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, inArray } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  
  // Teams
  getProjectTeams(projectId: string): Promise<Team[]>;
  getTeam(id: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team>;
  deleteTeam(id: string): Promise<void>;
  
  // Team Members
  getTeamMembers(teamId: string): Promise<(TeamMember & { user: User })[]>;
  createTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  updateTeamMember(teamId: string, userId: string, member: Partial<InsertTeamMember>): Promise<TeamMember>;
  removeTeamMember(teamId: string, userId: string): Promise<void>;
  
  // Cascade Items
  getProjectItems(projectId: string): Promise<CascadeItem[]>;
  getItemsByLevel(projectId: string, level: number): Promise<CascadeItem[]>;
  getItem(id: string): Promise<CascadeItem | undefined>;
  createItem(item: InsertCascadeItem): Promise<CascadeItem>;
  updateItem(id: string, item: Partial<InsertCascadeItem>): Promise<CascadeItem>;
  deleteItem(id: string): Promise<void>;
  getItemChildren(parentId: string): Promise<CascadeItem[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.updatedAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db
      .insert(projects)
      .values(project)
      .returning();
    return newProject;
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project> {
    const [updatedProject] = await db
      .update(projects)
      .set({ ...project, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updatedProject;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Teams
  async getProjectTeams(projectId: string): Promise<Team[]> {
    return await db
      .select()
      .from(teams)
      .where(eq(teams.projectId, projectId))
      .orderBy(desc(teams.createdAt));
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team || undefined;
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [newTeam] = await db
      .insert(teams)
      .values(team)
      .returning();
    return newTeam;
  }

  async updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team> {
    const [updatedTeam] = await db
      .update(teams)
      .set({ ...team, updatedAt: new Date() })
      .where(eq(teams.id, id))
      .returning();
    return updatedTeam;
  }

  async deleteTeam(id: string): Promise<void> {
    await db.delete(teams).where(eq(teams.id, id));
  }

  // Team Members
  async getTeamMembers(teamId: string): Promise<(TeamMember & { user: User })[]> {
    const members = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.teamId, teamId));
    
    if (members.length === 0) {
      return [];
    }

    const userIds = members.map(member => member.userId);
    const usersList = await db
      .select()
      .from(users)
      .where(inArray(users.id, userIds));

    return members.map(member => ({
      ...member,
      user: usersList.find(user => user.id === member.userId)!
    }));
  }

  async createTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const [newMember] = await db
      .insert(teamMembers)
      .values(member)
      .returning();
    return newMember;
  }

  async updateTeamMember(teamId: string, userId: string, member: Partial<InsertTeamMember>): Promise<TeamMember> {
    const [updatedMember] = await db
      .update(teamMembers)
      .set({ ...member, updatedAt: new Date() })
      .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)))
      .returning();
    return updatedMember;
  }

  async removeTeamMember(teamId: string, userId: string): Promise<void> {
    await db
      .delete(teamMembers)
      .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
  }

  // Cascade Items
  async getProjectItems(projectId: string): Promise<CascadeItem[]> {
    return await db
      .select()
      .from(cascadeItems)
      .where(eq(cascadeItems.projectId, projectId))
      .orderBy(asc(cascadeItems.level), asc(cascadeItems.position));
  }

  async getItemsByLevel(projectId: string, level: number): Promise<CascadeItem[]> {
    return await db
      .select()
      .from(cascadeItems)
      .where(and(eq(cascadeItems.projectId, projectId), eq(cascadeItems.level, level)))
      .orderBy(asc(cascadeItems.position));
  }

  async getItem(id: string): Promise<CascadeItem | undefined> {
    const [item] = await db.select().from(cascadeItems).where(eq(cascadeItems.id, id));
    return item || undefined;
  }

  async createItem(item: InsertCascadeItem): Promise<CascadeItem> {
    const [newItem] = await db
      .insert(cascadeItems)
      .values(item)
      .returning();
    return newItem;
  }

  async updateItem(id: string, item: Partial<InsertCascadeItem>): Promise<CascadeItem> {
    const [updatedItem] = await db
      .update(cascadeItems)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(cascadeItems.id, id))
      .returning();
    return updatedItem;
  }

  async deleteItem(id: string): Promise<void> {
    await db.delete(cascadeItems).where(eq(cascadeItems.id, id));
  }

  async getItemChildren(parentId: string): Promise<CascadeItem[]> {
    return await db
      .select()
      .from(cascadeItems)
      .where(eq(cascadeItems.parentId, parentId))
      .orderBy(asc(cascadeItems.position));
  }

  // Enhanced methods for advanced features
  async createActivity(activity: any): Promise<any> {
    // Mock implementation for activity tracking
    return activity;
  }

  async createAnalytics(analytics: any): Promise<any> {
    // Mock implementation for analytics
    return analytics;
  }

  async getAnalyticsHistory(projectId: string, days: number): Promise<any[]> {
    // Mock implementation for analytics history
    return [];
  }

  async createIntegration(integration: any): Promise<any> {
    // Mock implementation for integrations
    return integration;
  }

  async getProjectIntegrations(projectId: string): Promise<any[]> {
    // Mock implementation for getting integrations
    return [];
  }

  async updateIntegration(integrationId: string, updates: any): Promise<void> {
    // Mock implementation for updating integrations
  }

  async getItemByExternalId(projectId: string, externalType: string, externalId: string): Promise<any> {
    // Mock implementation for finding items by external ID
    return null;
  }

  async createAiInsight(insight: any): Promise<any> {
    // Mock implementation for AI insights
    return insight;
  }

  async getProjectInsights(projectId: string, limit: number): Promise<any[]> {
    // Mock implementation for getting insights
    return [];
  }

  async updateAiInsight(insightId: string, updates: any): Promise<void> {
    // Mock implementation for updating insights
  }
}

export const storage = new DatabaseStorage();
