import { storage } from "../storage";
import { type ProjectAnalytics, type InsertAnalytics, type CascadeItem } from "@shared/schema";

interface ProjectMetrics {
  totalItems: number;
  completedItems: number;
  inProgressItems: number;
  blockedItems: number;
  completionRate: number;
  velocity: number; // items completed per week
  levelDistribution: Record<number, number>;
  priorityDistribution: Record<string, number>;
  ownerWorkload: Record<string, number>;
  avgTimeToComplete: number;
  riskScore: number; // 0-100
  bottlenecks: string[];
}

interface ProjectHealth {
  score: number; // 0-100
  status: 'excellent' | 'good' | 'warning' | 'critical';
  issues: string[];
  recommendations: string[];
}

export class AnalyticsService {
  constructor() {}

  async calculateProjectMetrics(projectId: string): Promise<ProjectMetrics> {
    const items = await storage.getProjectItems(projectId);
    
    const totalItems = items.length;
    const completedItems = items.filter(item => item.status === 'completed').length;
    const inProgressItems = items.filter(item => item.status === 'in_progress').length;
    const blockedItems = items.filter(item => item.status === 'blocked').length;
    
    const completionRate = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;
    
    // Calculate velocity (items completed in last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentCompletions = items.filter(item => 
      item.status === 'completed' && 
      item.updatedAt && 
      new Date(item.updatedAt) > weekAgo
    ).length;
    
    // Level distribution
    const levelDistribution: Record<number, number> = {};
    for (let i = 1; i <= 15; i++) {
      levelDistribution[i] = items.filter(item => item.level === i).length;
    }
    
    // Priority distribution
    const priorityDistribution: Record<string, number> = {
      low: items.filter(item => item.priority === 'low').length,
      medium: items.filter(item => item.priority === 'medium').length,
      high: items.filter(item => item.priority === 'high').length,
      critical: items.filter(item => item.priority === 'critical').length,
    };
    
    // Owner workload
    const ownerWorkload: Record<string, number> = {};
    items.forEach(item => {
      const owner = item.owner || 'Unassigned';
      ownerWorkload[owner] = (ownerWorkload[owner] || 0) + 1;
    });
    
    // Calculate average time to complete
    const completedWithDates = items.filter(item => 
      item.status === 'completed' && item.createdAt && item.updatedAt
    );
    
    const avgTimeToComplete = completedWithDates.length > 0 
      ? completedWithDates.reduce((sum, item) => {
          const created = new Date(item.createdAt!);
          const completed = new Date(item.updatedAt!);
          return sum + (completed.getTime() - created.getTime());
        }, 0) / completedWithDates.length / (1000 * 60 * 60 * 24) // Convert to days
      : 0;
    
    // Calculate risk score
    const riskScore = this.calculateRiskScore(items);
    
    // Identify bottlenecks
    const bottlenecks = this.identifyBottlenecks(items);
    
    return {
      totalItems,
      completedItems,
      inProgressItems,
      blockedItems,
      completionRate,
      velocity: recentCompletions,
      levelDistribution,
      priorityDistribution,
      ownerWorkload,
      avgTimeToComplete,
      riskScore,
      bottlenecks
    };
  }

  private calculateRiskScore(items: CascadeItem[]): number {
    let riskScore = 0;
    
    // High risk if many blocked items
    const blockedPercentage = items.filter(item => item.status === 'blocked').length / items.length * 100;
    riskScore += blockedPercentage * 0.4;
    
    // High risk if many critical priority items
    const criticalPercentage = items.filter(item => item.priority === 'critical').length / items.length * 100;
    riskScore += criticalPercentage * 0.3;
    
    // High risk if items are old and not completed
    const now = new Date();
    const oldItems = items.filter(item => {
      if (!item.createdAt || item.status === 'completed') return false;
      const daysSinceCreated = (now.getTime() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceCreated > 30;
    }).length;
    
    const oldItemsPercentage = oldItems / items.length * 100;
    riskScore += oldItemsPercentage * 0.3;
    
    return Math.min(100, Math.max(0, riskScore));
  }

  private identifyBottlenecks(items: CascadeItem[]): string[] {
    const bottlenecks: string[] = [];
    
    // Check for levels with many blocked items
    const levelStats: Record<number, { total: number; blocked: number }> = {};
    
    items.forEach(item => {
      if (!levelStats[item.level]) {
        levelStats[item.level] = { total: 0, blocked: 0 };
      }
      levelStats[item.level].total++;
      if (item.status === 'blocked') {
        levelStats[item.level].blocked++;
      }
    });
    
    Object.entries(levelStats).forEach(([level, stats]) => {
      if (stats.total > 0 && (stats.blocked / stats.total) > 0.5) {
        bottlenecks.push(`Level ${level} has high blocking rate (${Math.round(stats.blocked / stats.total * 100)}%)`);
      }
    });
    
    // Check for overloaded owners
    const ownerStats: Record<string, { total: number; inProgress: number }> = {};
    
    items.forEach(item => {
      const owner = item.owner || 'Unassigned';
      if (!ownerStats[owner]) {
        ownerStats[owner] = { total: 0, inProgress: 0 };
      }
      ownerStats[owner].total++;
      if (item.status === 'in_progress') {
        ownerStats[owner].inProgress++;
      }
    });
    
    Object.entries(ownerStats).forEach(([owner, stats]) => {
      if (stats.inProgress > 10) {
        bottlenecks.push(`${owner} has too many items in progress (${stats.inProgress})`);
      }
    });
    
    return bottlenecks;
  }

  async calculateProjectHealth(projectId: string): Promise<ProjectHealth> {
    const metrics = await this.calculateProjectMetrics(projectId);
    let score = 100;
    const issues: string[] = [];
    const recommendations: string[] = [];
    
    // Deduct points for various issues
    if (metrics.completionRate < 50) {
      score -= 20;
      issues.push(`Low completion rate (${metrics.completionRate.toFixed(1)}%)`);
      recommendations.push("Focus on completing existing items before adding new ones");
    }
    
    if (metrics.blockedItems > metrics.totalItems * 0.2) {
      score -= 25;
      issues.push(`High number of blocked items (${metrics.blockedItems})`);
      recommendations.push("Address blocking issues to improve flow");
    }
    
    if (metrics.velocity < 1) {
      score -= 15;
      issues.push("Low velocity (less than 1 item completed per week)");
      recommendations.push("Consider breaking down items into smaller tasks");
    }
    
    if (metrics.riskScore > 60) {
      score -= 20;
      issues.push(`High risk score (${metrics.riskScore.toFixed(1)})`);
      recommendations.push("Review and mitigate identified risks");
    }
    
    if (metrics.bottlenecks.length > 0) {
      score -= 10 * metrics.bottlenecks.length;
      issues.push(`${metrics.bottlenecks.length} bottlenecks identified`);
      recommendations.push("Address bottlenecks to improve flow");
    }
    
    score = Math.max(0, score);
    
    let status: ProjectHealth['status'];
    if (score >= 80) status = 'excellent';
    else if (score >= 60) status = 'good';
    else if (score >= 40) status = 'warning';
    else status = 'critical';
    
    return {
      score,
      status,
      issues,
      recommendations
    };
  }

  async storeProjectAnalytics(projectId: string): Promise<void> {
    const metrics = await this.calculateProjectMetrics(projectId);
    const health = await this.calculateProjectHealth(projectId);
    
    const analyticsData: InsertAnalytics = {
      projectId,
      date: new Date(),
      metrics: {
        ...metrics,
        health
      }
    };
    
    await storage.createAnalytics(analyticsData);
  }

  async getProjectAnalyticsHistory(projectId: string, days: number = 30): Promise<ProjectAnalytics[]> {
    return await storage.getAnalyticsHistory(projectId, days);
  }

  async generateDashboardData(projectId: string) {
    const metrics = await this.calculateProjectMetrics(projectId);
    const health = await this.calculateProjectHealth(projectId);
    const history = await this.getProjectAnalyticsHistory(projectId);
    
    return {
      currentMetrics: metrics,
      health,
      trends: this.calculateTrends(history),
      insights: this.generateInsights(metrics, health)
    };
  }

  private calculateTrends(history: ProjectAnalytics[]) {
    if (history.length < 2) return null;
    
    const latest = history[history.length - 1];
    const previous = history[history.length - 2];
    
    const latestMetrics = latest.metrics as any;
    const previousMetrics = previous.metrics as any;
    
    return {
      completionRate: {
        current: latestMetrics.completionRate,
        change: latestMetrics.completionRate - previousMetrics.completionRate,
        trend: latestMetrics.completionRate > previousMetrics.completionRate ? 'up' : 'down'
      },
      velocity: {
        current: latestMetrics.velocity,
        change: latestMetrics.velocity - previousMetrics.velocity,
        trend: latestMetrics.velocity > previousMetrics.velocity ? 'up' : 'down'
      }
    };
  }

  private generateInsights(metrics: ProjectMetrics, health: ProjectHealth): string[] {
    const insights: string[] = [];
    
    if (metrics.velocity > 5) {
      insights.push("🚀 High velocity team - great momentum!");
    }
    
    if (metrics.completionRate > 80) {
      insights.push("🎯 Excellent completion rate - team is highly effective");
    }
    
    if (health.score > 85) {
      insights.push("💪 Project health is excellent - keep up the great work!");
    }
    
    // Find the most productive level
    const maxLevel = Object.entries(metrics.levelDistribution)
      .reduce((max, [level, count]) => count > max.count ? { level: parseInt(level), count } : max, { level: 1, count: 0 });
    
    if (maxLevel.count > 0) {
      insights.push(`📊 Most active level: Level ${maxLevel.level} with ${maxLevel.count} items`);
    }
    
    return insights;
  }
}

export const analyticsService = new AnalyticsService();