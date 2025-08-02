import { storage } from "../storage";
import { type IntegrationConfig, type InsertIntegration } from "@shared/schema";

interface GitHubConfig {
  token: string;
  repository: string;
  webhookSecret?: string;
}

interface JiraConfig {
  url: string;
  email: string;
  token: string;
  project: string;
}

interface SlackConfig {
  botToken: string;
  channelId: string;
  webhookUrl?: string;
}

export class IntegrationsService {
  constructor() {}

  async createIntegration(projectId: string, type: string, config: any): Promise<IntegrationConfig> {
    const integrationData: InsertIntegration = {
      projectId,
      type,
      config,
      isActive: true
    };

    return await storage.createIntegration(integrationData);
  }

  async getProjectIntegrations(projectId: string): Promise<IntegrationConfig[]> {
    return await storage.getProjectIntegrations(projectId);
  }

  async toggleIntegration(integrationId: string, isActive: boolean): Promise<void> {
    await storage.updateIntegration(integrationId, { isActive });
  }

  // GitHub Integration
  async syncWithGitHub(projectId: string): Promise<void> {
    const integrations = await this.getProjectIntegrations(projectId);
    const githubIntegration = integrations.find(i => i.type === 'github' && i.isActive);
    
    if (!githubIntegration) {
      throw new Error('GitHub integration not configured');
    }

    const config = githubIntegration.config as GitHubConfig;
    
    try {
      // Fetch GitHub issues and PRs
      const response = await fetch(`https://api.github.com/repos/${config.repository}/issues`, {
        headers: {
          'Authorization': `token ${config.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.statusText}`);
      }

      const issues = await response.json();
      
      // Create cascade items for GitHub issues
      for (const issue of issues) {
        const existingItem = await storage.getItemByExternalId(projectId, 'github', issue.id.toString());
        
        if (!existingItem) {
          await storage.createItem({
            projectId,
            level: 14, // Level 14: Issue → Resolution
            title: issue.title,
            description: issue.body || '',
            status: issue.state === 'open' ? 'active' : 'completed',
            priority: this.mapGitHubPriorityToCascade(issue.labels),
            owner: issue.assignee?.login || null,
            metadata: {
              externalId: issue.id.toString(),
              externalType: 'github',
              githubUrl: issue.html_url,
              githubNumber: issue.number
            },
            position: 0
          });
        }
      }
    } catch (error) {
      console.error('GitHub sync error:', error);
      throw error;
    }
  }

  private mapGitHubPriorityToCascade(labels: any[]): string {
    const priorityLabels = labels.map(l => l.name.toLowerCase());
    
    if (priorityLabels.some(l => l.includes('critical') || l.includes('urgent'))) {
      return 'critical';
    } else if (priorityLabels.some(l => l.includes('high'))) {
      return 'high';
    } else if (priorityLabels.some(l => l.includes('low'))) {
      return 'low';
    }
    
    return 'medium';
  }

  // Jira Integration
  async syncWithJira(projectId: string): Promise<void> {
    const integrations = await this.getProjectIntegrations(projectId);
    const jiraIntegration = integrations.find(i => i.type === 'jira' && i.isActive);
    
    if (!jiraIntegration) {
      throw new Error('Jira integration not configured');
    }

    const config = jiraIntegration.config as JiraConfig;
    
    try {
      const auth = Buffer.from(`${config.email}:${config.token}`).toString('base64');
      
      const response = await fetch(`${config.url}/rest/api/3/search?jql=project=${config.project}`, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Jira API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Create cascade items for Jira issues
      for (const issue of data.issues) {
        const existingItem = await storage.getItemByExternalId(projectId, 'jira', issue.key);
        
        if (!existingItem) {
          await storage.createItem({
            projectId,
            level: this.mapJiraTypeToLevel(issue.fields.issuetype.name),
            title: issue.fields.summary,
            description: issue.fields.description || '',
            status: this.mapJiraStatusToCascade(issue.fields.status.name),
            priority: this.mapJiraPriorityToCascade(issue.fields.priority?.name),
            owner: issue.fields.assignee?.displayName || null,
            metadata: {
              externalId: issue.key,
              externalType: 'jira',
              jiraUrl: `${config.url}/browse/${issue.key}`,
              issueType: issue.fields.issuetype.name
            },
            position: 0
          });
        }
      }
    } catch (error) {
      console.error('Jira sync error:', error);
      throw error;
    }
  }

  private mapJiraTypeToLevel(issueType: string): number {
    const type = issueType.toLowerCase();
    
    if (type.includes('epic')) return 8;
    if (type.includes('story')) return 9;
    if (type.includes('task')) return 11;
    if (type.includes('bug')) return 15;
    if (type.includes('issue')) return 14;
    
    return 11; // Default to Task level
  }

  private mapJiraStatusToCascade(status: string): string {
    const statusLower = status.toLowerCase();
    
    if (statusLower.includes('done') || statusLower.includes('closed') || statusLower.includes('resolved')) {
      return 'completed';
    } else if (statusLower.includes('progress') || statusLower.includes('review')) {
      return 'in_progress';
    } else if (statusLower.includes('blocked') || statusLower.includes('impediment')) {
      return 'blocked';
    }
    
    return 'active';
  }

  private mapJiraPriorityToCascade(priority?: string): string {
    if (!priority) return 'medium';
    
    const priorityLower = priority.toLowerCase();
    
    if (priorityLower.includes('critical') || priorityLower.includes('highest')) {
      return 'critical';
    } else if (priorityLower.includes('high')) {
      return 'high';
    } else if (priorityLower.includes('low') || priorityLower.includes('lowest')) {
      return 'low';
    }
    
    return 'medium';
  }

  // Slack Integration
  async sendSlackNotification(projectId: string, message: string): Promise<void> {
    const integrations = await this.getProjectIntegrations(projectId);
    const slackIntegration = integrations.find(i => i.type === 'slack' && i.isActive);
    
    if (!slackIntegration) {
      return; // Silently fail if Slack not configured
    }

    const config = slackIntegration.config as SlackConfig;
    
    try {
      if (config.webhookUrl) {
        // Use webhook
        await fetch(config.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: message })
        });
      } else if (config.botToken && config.channelId) {
        // Use Slack Web API
        await fetch('https://slack.com/api/chat.postMessage', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.botToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            channel: config.channelId,
            text: message
          })
        });
      }
    } catch (error) {
      console.error('Slack notification error:', error);
    }
  }

  async notifyProjectUpdate(projectId: string, action: string, itemTitle?: string): Promise<void> {
    let message = '';
    
    switch (action) {
      case 'item_created':
        message = `📝 New item created: ${itemTitle}`;
        break;
      case 'item_completed':
        message = `✅ Item completed: ${itemTitle}`;
        break;
      case 'item_blocked':
        message = `🚫 Item blocked: ${itemTitle}`;
        break;
      default:
        message = `🔄 Project updated`;
    }
    
    await this.sendSlackNotification(projectId, message);
  }

  // Webhook handlers
  async handleGitHubWebhook(payload: any, projectId: string): Promise<void> {
    if (payload.action === 'opened' && payload.issue) {
      // New issue created
      await this.syncWithGitHub(projectId);
      await this.notifyProjectUpdate(projectId, 'item_created', payload.issue.title);
    } else if (payload.action === 'closed' && payload.issue) {
      // Issue closed
      await this.syncWithGitHub(projectId);
      await this.notifyProjectUpdate(projectId, 'item_completed', payload.issue.title);
    }
  }

  async handleJiraWebhook(payload: any, projectId: string): Promise<void> {
    if (payload.webhookEvent === 'jira:issue_created') {
      // New issue created
      await this.syncWithJira(projectId);
      await this.notifyProjectUpdate(projectId, 'item_created', payload.issue.fields.summary);
    } else if (payload.webhookEvent === 'jira:issue_updated') {
      // Issue updated
      await this.syncWithJira(projectId);
      
      if (payload.issue.fields.status.name.toLowerCase().includes('done')) {
        await this.notifyProjectUpdate(projectId, 'item_completed', payload.issue.fields.summary);
      }
    }
  }
}

export const integrationsService = new IntegrationsService();