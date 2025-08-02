import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique()
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cascadeItems = pgTable("cascade_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  level: integer("level").notNull(), // 1-15
  title: text("title").notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  priority: varchar("priority", { length: 20 }).notNull().default("medium"),
  owner: text("owner"),
  parentId: varchar("parent_id"),
  dueDate: timestamp("due_date"),
  startDate: timestamp("start_date"),
  assignedTo: varchar("assigned_to"),
  teamId: varchar("team_id"),
  metadata: jsonb("metadata").default({}),
  position: integer("position").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enhanced schemas for advanced features
export const projectCollaborators = pgTable("project_collaborators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull().default("member"), // owner, admin, member, viewer
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const projectActivity = pgTable("project_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  itemId: varchar("item_id").references(() => cascadeItems.id, { onDelete: "set null" }),
  action: varchar("action", { length: 50 }).notNull(), // created, updated, deleted, status_changed, etc.
  details: jsonb("details").default({}),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const integrationConfigs = pgTable("integration_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).notNull(), // github, jira, slack
  config: jsonb("config").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projectAnalytics = pgTable("project_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  metrics: jsonb("metrics").notNull(), // completion rates, velocity, etc.
});

export const aiInsights = pgTable("ai_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(), // risk_assessment, recommendation, prediction
  content: jsonb("content").notNull(),
  confidence: integer("confidence"), // 0-100
  isRead: boolean("is_read").default(false),
  generatedAt: timestamp("generated_at").defaultNow(),
});

export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  projectId: varchar("project_id").references(() => projects.id, { onDelete: "cascade" }),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamId: varchar("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull().default("member"), // owner, admin, member
  invitedAt: timestamp("invited_at").defaultNow(),
  joinedAt: timestamp("joined_at"),
  updatedAt: timestamp("updated_at"),
  invitationStatus: varchar("invitation_status", { length: 20 }).notNull().default("pending"), // pending, accepted, declined
});

export const projectsRelations = relations(projects, ({ many }) => ({
  items: many(cascadeItems),
}));

export const cascadeItemsRelations = relations(cascadeItems, ({ one, many }) => ({
  project: one(projects, {
    fields: [cascadeItems.projectId],
    references: [projects.id],
  }),
  parent: one(cascadeItems, {
    fields: [cascadeItems.parentId],
    references: [cascadeItems.id],
    relationName: "parent_child",
  }),
  children: many(cascadeItems, {
    relationName: "parent_child",
  }),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCascadeItemSchema = createInsertSchema(cascadeItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateCascadeItemSchema = insertCascadeItemSchema.partial();

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  invitedAt: true,
  joinedAt: true,
});

// New insert schemas for enhanced features
export const insertCollaboratorSchema = createInsertSchema(projectCollaborators).omit({
  id: true,
  joinedAt: true,
});

export const insertActivitySchema = createInsertSchema(projectActivity).omit({
  id: true,
  timestamp: true,
});

export const insertIntegrationSchema = createInsertSchema(integrationConfigs).omit({
  id: true,
  createdAt: true,
});

export const insertAnalyticsSchema = createInsertSchema(projectAnalytics).omit({
  id: true,
});

export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({
  id: true,
  generatedAt: true,
});

// Type exports
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertCascadeItem = z.infer<typeof insertCascadeItemSchema>;
export type CascadeItem = typeof cascadeItems.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Team = typeof teams.$inferSelect;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;

// Enhanced types
export type ProjectCollaborator = typeof projectCollaborators.$inferSelect;
export type InsertCollaborator = z.infer<typeof insertCollaboratorSchema>;
export type ProjectActivity = typeof projectActivity.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type IntegrationConfig = typeof integrationConfigs.$inferSelect;
export type InsertIntegration = z.infer<typeof insertIntegrationSchema>;
export type ProjectAnalytics = typeof projectAnalytics.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;
