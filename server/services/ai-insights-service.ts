import { storage } from "../storage";
import { type AiInsight, type InsertAiInsight, type CascadeItem } from "@shared/schema";
import { analyticsService } from "./analytics-service";

interface ProjectInsight {
  type: 'risk_assessment' | 'recommendation' | 'prediction' | 'optimization';
  title: string;
  description: string;
  actionable: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  data: any;
}

export class AiInsightsService {
  [x: string]: any;
  constructor() {}

  async generateProjectInsights(projectId: string): Promise<ProjectInsight[]> {
    const items = await storage.getProjectItems(projectId);
    const metrics = await analyticsService.calculateProjectMetrics(projectId);
    const health = await analyticsService.calculateProjectHealth(projectId);
    
    const insights: ProjectInsight[] = [];
    
    // Risk Assessment Insights
    insights.push(...this.analyzeRisks(items, metrics));
    
    // Bottleneck Detection
    insights.push(...this.detectBottlenecks(items, metrics));
    
    // Productivity Recommendations
    insights.push(...this.generateProductivityRecommendations(items, metrics));
    
    // Resource Optimization
    insights.push(...this.analyzeResourceOptimization(items, metrics));
    
    // Cascade Flow Analysis
    insights.push(...this.analyzeCascadeFlow(items));
    
    // Predictive Insights
    insights.push(...this.generatePredictions(items, metrics, health));
    
    // Store insights in database
    for (const insight of insights) {
      await this.storeInsight(projectId, insight);
    }
    
    return insights;
  }

  private analyzeRisks(items: CascadeItem[], metrics: any): ProjectInsight[] {
    const insights: ProjectInsight[] = [];
    
    // High number of blocked items
    if (metrics.blockedItems > metrics.totalItems * 0.15) {
      insights.push({
        type: 'risk_assessment',
        title: 'High Blocking Risk',
        description: `${metrics.blockedItems} items are currently blocked, representing ${Math.round(metrics.blockedItems/metrics.totalItems*100)}% of your project. This could significantly impact delivery timelines.`,
        actionable: true,
        priority: 'high',
        confidence: 85,
        data: {
          blockedItems: metrics.blockedItems,
          percentage: Math.round(metrics.blockedItems/metrics.totalItems*100),
          recommendation: 'Schedule a team meeting to identify and resolve blocking issues'
        }
      });
    }
    
    // Critical items not progressing
    const criticalItems = items.filter(item => item.priority === 'critical');
    const staleCriticalItems = criticalItems.filter(item => {
      if (!item.updatedAt) return false;
      const daysSinceUpdate = (new Date().getTime() - new Date(item.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate > 7;
    });
    
    if (staleCriticalItems.length > 0) {
      insights.push({
        type: 'risk_assessment',
        title: 'Stale Critical Items',
        description: `${staleCriticalItems.length} critical priority items haven't been updated in over a week. This poses a significant delivery risk.`,
        actionable: true,
        priority: 'critical',
        confidence: 90,
        data: {
          staleItems: staleCriticalItems.map(item => ({ id: item.id, title: item.title, daysSinceUpdate: Math.floor((new Date().getTime() - new Date(item.updatedAt!).getTime()) / (1000 * 60 * 60 * 24)) })),
          recommendation: 'Immediately review and prioritize these critical items'
        }
      });
    }
    
    return insights;
  }

  private detectBottlenecks(items: CascadeItem[], metrics: any): ProjectInsight[] {
    const insights: ProjectInsight[] = [];
    
    // Level-based bottlenecks
    const levelStats: Record<number, { total: number; completed: number; blocked: number }> = {};
    
    items.forEach(item => {
      if (!levelStats[item.level]) {
        levelStats[item.level] = { total: 0, completed: 0, blocked: 0 };
      }
      levelStats[item.level].total++;
      if (item.status === 'completed') levelStats[item.level].completed++;
      if (item.status === 'blocked') levelStats[item.level].blocked++;
    });
    
    Object.entries(levelStats).forEach(([level, stats]) => {
      const completionRate = stats.total > 0 ? stats.completed / stats.total : 0;
      const blockingRate = stats.total > 0 ? stats.blocked / stats.total : 0;
      
      if (stats.total >= 3 && (completionRate < 0.3 || blockingRate > 0.4)) {
        insights.push({
          type: 'recommendation',
          title: `Level ${level} Bottleneck Detected`,
          description: `Level ${level} has ${stats.total} items with ${Math.round(completionRate*100)}% completion rate and ${Math.round(blockingRate*100)}% blocking rate. This level needs attention.`,
          actionable: true,
          priority: blockingRate > 0.5 ? 'high' : 'medium',
          confidence: 80,
          data: {
            level: parseInt(level),
            stats,
            recommendation: blockingRate > 0.4 ? 'Focus on unblocking items at this level' : 'Allocate more resources to this level'
          }
        });
      }
    });
    
    return insights;
  }

  private generateProductivityRecommendations(items: CascadeItem[], metrics: any): ProjectInsight[] {
    const insights: ProjectInsight[] = [];
    
    // Low velocity recommendation
    if (metrics.velocity < 2) {
      insights.push({
        type: 'recommendation',
        title: 'Low Team Velocity',
        description: `Current velocity is ${metrics.velocity} items per week. Consider breaking down larger items into smaller, more manageable tasks.`,
        actionable: true,
        priority: 'medium',
        confidence: 75,
        data: {
          currentVelocity: metrics.velocity,
          recommendation: 'Break down items into smaller tasks and remove blockers'
        }
      });
    }
    
    // Uneven workload distribution
const maxWorkload = Math.max(...Object.values(metrics.ownerWorkload) as number[]);
    const avgWorkload = Object.values(metrics.ownerWorkload).reduce((sum: number, count: any) => sum + (count as number), 0) / Object.keys(metrics.ownerWorkload).length;
    
    if (maxWorkload > avgWorkload * 2) {
      const overloadedOwner = Object.entries(metrics.ownerWorkload).find(([_, count]) => count === maxWorkload);
      
      insights.push({
        type: 'recommendation',
        title: 'Uneven Workload Distribution',
        description: `${overloadedOwner?.[0]} has ${maxWorkload} items while the average is ${Math.round(avgWorkload)}. Consider redistributing work.`,
        actionable: true,
        priority: 'medium',
        confidence: 70,
        data: {
          overloadedOwner: overloadedOwner?.[0],
          maxWorkload,
          avgWorkload: Math.round(avgWorkload),
          recommendation: 'Redistribute work more evenly across team members'
        }
      });
    }
    
    return insights;
  }

  private analyzeResourceOptimization(items: CascadeItem[], metrics: any): ProjectInsight[] {
    const insights: ProjectInsight[] = [];
    
    // Identify unused cascade levels
    const emptyLevels = [];
    for (let i = 1; i <= 15; i++) {
      if (metrics.levelDistribution[i] === 0) {
        emptyLevels.push(i);
      }
    }
    
    if (emptyLevels.length > 5) {
      insights.push({
        type: 'optimization',
        title: 'Underutilized Cascade Levels',
        description: `${emptyLevels.length} cascade levels are empty. Consider if your project would benefit from using these levels for better organization.`,
        actionable: true,
        priority: 'low',
        confidence: 60,
        data: {
          emptyLevels,
          recommendation: 'Review if additional cascade levels would improve project organization'
        }
      });
    }
    
    return insights;
  }

  private analyzeCascadeFlow(items: CascadeItem[]): ProjectInsight[] {
    const insights: ProjectInsight[] = [];
    
    // Analyze parent-child relationships
    const orphanItems = items.filter(item => {
      if (item.level === 1) return false; // Level 1 items don't need parents
      return !item.parentId;
    });
    
    if (orphanItems.length > items.length * 0.3) {
      insights.push({
        type: 'recommendation',
        title: 'Weak Cascade Structure',
        description: `${orphanItems.length} items lack parent-child relationships. Strengthen the cascade structure for better traceability.`,
        actionable: true,
        priority: 'medium',
        confidence: 70,
        data: {
          orphanItems: orphanItems.length,
          percentage: Math.round(orphanItems.length / items.length * 100),
          recommendation: 'Link items to their parent cascade levels for better traceability'
        }
      });
    }
    
    return insights;
  }

  private generatePredictions(items: CascadeItem[], metrics: any, health: any): ProjectInsight[] {
    const insights: ProjectInsight[] = [];
    
    // Completion date prediction
    if (metrics.velocity > 0) {
      const remainingItems = metrics.totalItems - metrics.completedItems;
      const estimatedWeeksToComplete = remainingItems / metrics.velocity;
      const estimatedCompletionDate = new Date();
      estimatedCompletionDate.setDate(estimatedCompletionDate.getDate() + (estimatedWeeksToComplete * 7));
      
      insights.push({
        type: 'prediction',
        title: 'Project Completion Prediction',
        description: `Based on current velocity of ${metrics.velocity} items/week, project completion is predicted for ${estimatedCompletionDate.toLocaleDateString()}.`,
        actionable: false,
        priority: 'low',
        confidence: metrics.velocity >= 1 ? 70 : 40,
        data: {
          estimatedCompletionDate: estimatedCompletionDate.toISOString(),
          weeksRemaining: Math.ceil(estimatedWeeksToComplete),
          currentVelocity: metrics.velocity,
          remainingItems
        }
      });
    }
    
    // Health trend prediction
    if (health.score < 60) {
      insights.push({
        type: 'prediction',
        title: 'Project Health Decline Risk',
        description: `Current health score of ${health.score}/100 indicates potential project delivery risks. Immediate intervention recommended.`,
        actionable: true,
        priority: health.score < 40 ? 'critical' : 'high',
        confidence: 85,
        data: {
          currentScore: health.score,
          issues: health.issues,
          recommendations: health.recommendations
        }
      });
    }
    
    return insights;
  }

  private async storeInsight(projectId: string, insight: ProjectInsight): Promise<void> {
    const insertData: InsertAiInsight = {
      projectId,
      type: insight.type,
      content: {
        title: insight.title,
        description: insight.description,
        actionable: insight.actionable,
        priority: insight.priority,
        data: insight.data
      },
      confidence: insight.confidence,
      isRead: false
    };
    
    await storage.createAiInsight(insertData);
  }

  async getProjectInsights(projectId: string, limit: number = 10): Promise<AiInsight[]> {
    return await storage.getProjectInsights(projectId, limit);
  }

  async markInsightAsRead(insightId: string): Promise<void> {
    await storage.updateAiInsight(insightId, { isRead: true });
  }

  async generateWeeklyReport(projectId: string): Promise<any> {
    const insights = await this.generateProjectInsights(projectId);
    const metrics = await analyticsService.calculateProjectMetrics(projectId);
    const health = await analyticsService.calculateProjectHealth(projectId);
    
    return {
      summary: {
        totalInsights: insights.length,
        criticalInsights: insights.filter(i => i.priority === 'critical').length,
        actionableInsights: insights.filter(i => i.actionable).length,
        healthScore: health.score,
        velocity: metrics.velocity,
        completionRate: metrics.completionRate
      },
      keyInsights: insights.slice(0, 5), // Top 5 insights
      recommendations: insights
        .filter(i => i.type === 'recommendation' && i.actionable)
        .slice(0, 3)
        .map(i => i.description),
      predictions: insights
        .filter(i => i.type === 'prediction')
        .slice(0, 2)
        .map(i => i.description)
    };
  }
}

export const aiInsightsService = new AiInsightsService();