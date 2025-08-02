import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Github, MessageSquare, ExternalLink, Settings, RefreshCw, Plus, Check, X } from "lucide-react";
import { SiJira } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface IntegrationsPanelProps {
  projectId: string;
}

interface Integration {
  id: string;
  type: string;
  config: any;
  isActive: boolean;
  createdAt: string;
}

const IntegrationIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'github':
      return <Github className="h-4 w-4" />;
    case 'jira':
      return <SiJira className="h-4 w-4" />;
    case 'slack':
      return <MessageSquare className="h-4 w-4" />;
    default:
      return <ExternalLink className="h-4 w-4" />;
  }
};

export function IntegrationsPanel({ projectId }: IntegrationsPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddingIntegration, setIsAddingIntegration] = useState(false);

  const { data: integrations, isLoading } = useQuery({
    queryKey: ['/api/projects', projectId, 'integrations'],
    enabled: !!projectId
  });

  const createIntegrationMutation = useMutation({
    mutationFn: (data: { type: string; config: any }) =>
      apiRequest(`/api/projects/${projectId}/integrations`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'integrations'] });
      setIsAddingIntegration(false);
      toast({ title: "Integration created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create integration", variant: "destructive" });
    },
  });

  const syncIntegrationMutation = useMutation({
    mutationFn: (type: string) =>
      apiRequest(`/api/projects/${projectId}/integrations/sync/${type}`, {
        method: 'POST',
      }),
    onSuccess: () => {
      toast({ title: "Integration synced successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId] });
    },
    onError: () => {
      toast({ title: "Failed to sync integration", variant: "destructive" });
    },
  });

  const toggleIntegrationMutation = useMutation({
    mutationFn: ({ integrationId, isActive }: { integrationId: string; isActive: boolean }) =>
      apiRequest(`/api/integrations/${integrationId}/toggle`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'integrations'] });
      toast({ title: "Integration updated successfully" });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="h-32 animate-pulse bg-muted" />
        ))}
      </div>
    );
  }

  const activeIntegrations = integrations?.filter((int: Integration) => int.isActive) || [];
  const availableTypes = ['github', 'jira', 'slack'];
  const configuredTypes = integrations?.map((int: Integration) => int.type) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Integrations</h2>
          <p className="text-sm text-muted-foreground">
            Connect external tools to sync data and automate workflows
          </p>
        </div>
        <Dialog open={isAddingIntegration} onOpenChange={setIsAddingIntegration}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Integration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Integration</DialogTitle>
              <DialogDescription>
                Choose an integration type and configure its settings
              </DialogDescription>
            </DialogHeader>
            <Tabs defaultValue="github" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="github">GitHub</TabsTrigger>
                <TabsTrigger value="jira">Jira</TabsTrigger>
                <TabsTrigger value="slack">Slack</TabsTrigger>
              </TabsList>

              <TabsContent value="github">
                <GitHubIntegrationForm
                  onSubmit={(config) => createIntegrationMutation.mutate({ type: 'github', config })}
                  isSubmitting={createIntegrationMutation.isPending}
                />
              </TabsContent>

              <TabsContent value="jira">
                <JiraIntegrationForm
                  onSubmit={(config) => createIntegrationMutation.mutate({ type: 'jira', config })}
                  isSubmitting={createIntegrationMutation.isPending}
                />
              </TabsContent>

              <TabsContent value="slack">
                <SlackIntegrationForm
                  onSubmit={(config) => createIntegrationMutation.mutate({ type: 'slack', config })}
                  isSubmitting={createIntegrationMutation.isPending}
                />
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Integrations Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Active Integrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeIntegrations.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Available Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableTypes.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Sync Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="default">
              {activeIntegrations.length > 0 ? 'Connected' : 'Disconnected'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Configured Integrations */}
      <div className="space-y-4">
        <h3 className="text-base font-medium">Configured Integrations</h3>
        
        {integrations && integrations.length > 0 ? (
          <div className="space-y-4">
            {integrations.map((integration: Integration) => (
              <Card key={integration.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <IntegrationIcon type={integration.type} />
                      <div>
                        <CardTitle className="text-base capitalize">
                          {integration.type}
                        </CardTitle>
                        <CardDescription>
                          {getIntegrationDescription(integration)}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={integration.isActive}
                        onCheckedChange={(checked) =>
                          toggleIntegrationMutation.mutate({
                            integrationId: integration.id,
                            isActive: checked,
                          })
                        }
                      />
                      <Badge variant={integration.isActive ? "default" : "secondary"}>
                        {integration.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncIntegrationMutation.mutate(integration.type)}
                      disabled={!integration.isActive || syncIntegrationMutation.isPending}
                    >
                      <Sync className="h-3 w-3 mr-2" />
                      {syncIntegrationMutation.isPending ? 'Syncing...' : 'Sync Now'}
                    </Button>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Settings className="h-3 w-3 mr-2" />
                          Configure
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Integration Settings</DialogTitle>
                          <DialogDescription>
                            View and manage integration configuration
                          </DialogDescription>
                        </DialogHeader>
                        <IntegrationDetails integration={integration} />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-32">
              <p className="text-muted-foreground mb-2">No integrations configured</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddingIntegration(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Integration
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function GitHubIntegrationForm({ onSubmit, isSubmitting }: any) {
  const [config, setConfig] = useState({
    token: '',
    repository: '',
    webhookSecret: ''
  });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="github-token">Personal Access Token</Label>
        <Input
          id="github-token"
          type="password"
          value={config.token}
          onChange={(e) => setConfig({ ...config, token: e.target.value })}
          placeholder="ghp_xxxxxxxxxxxx"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="github-repo">Repository</Label>
        <Input
          id="github-repo"
          value={config.repository}
          onChange={(e) => setConfig({ ...config, repository: e.target.value })}
          placeholder="username/repository"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="github-webhook">Webhook Secret (Optional)</Label>
        <Input
          id="github-webhook"
          type="password"
          value={config.webhookSecret}
          onChange={(e) => setConfig({ ...config, webhookSecret: e.target.value })}
          placeholder="webhook secret"
        />
      </div>
      
      <Button
        onClick={() => onSubmit(config)}
        disabled={!config.token || !config.repository || isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Creating...' : 'Create GitHub Integration'}
      </Button>
    </div>
  );
}

function JiraIntegrationForm({ onSubmit, isSubmitting }: any) {
  const [config, setConfig] = useState({
    url: '',
    email: '',
    token: '',
    project: ''
  });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="jira-url">Jira URL</Label>
        <Input
          id="jira-url"
          value={config.url}
          onChange={(e) => setConfig({ ...config, url: e.target.value })}
          placeholder="https://your-domain.atlassian.net"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="jira-email">Email</Label>
        <Input
          id="jira-email"
          type="email"
          value={config.email}
          onChange={(e) => setConfig({ ...config, email: e.target.value })}
          placeholder="your-email@example.com"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="jira-token">API Token</Label>
        <Input
          id="jira-token"
          type="password"
          value={config.token}
          onChange={(e) => setConfig({ ...config, token: e.target.value })}
          placeholder="your-api-token"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="jira-project">Project Key</Label>
        <Input
          id="jira-project"
          value={config.project}
          onChange={(e) => setConfig({ ...config, project: e.target.value })}
          placeholder="PROJ"
        />
      </div>
      
      <Button
        onClick={() => onSubmit(config)}
        disabled={!config.url || !config.email || !config.token || !config.project || isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Creating...' : 'Create Jira Integration'}
      </Button>
    </div>
  );
}

function SlackIntegrationForm({ onSubmit, isSubmitting }: any) {
  const [config, setConfig] = useState({
    botToken: '',
    channelId: '',
    webhookUrl: ''
  });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="slack-token">Bot Token</Label>
        <Input
          id="slack-token"
          type="password"
          value={config.botToken}
          onChange={(e) => setConfig({ ...config, botToken: e.target.value })}
          placeholder="xoxb-xxxxxxxxxxxx"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="slack-channel">Channel ID</Label>
        <Input
          id="slack-channel"
          value={config.channelId}
          onChange={(e) => setConfig({ ...config, channelId: e.target.value })}
          placeholder="C1234567890"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="slack-webhook">Webhook URL (Alternative)</Label>
        <Input
          id="slack-webhook"
          value={config.webhookUrl}
          onChange={(e) => setConfig({ ...config, webhookUrl: e.target.value })}
          placeholder="https://hooks.slack.com/services/..."
        />
      </div>
      
      <Button
        onClick={() => onSubmit(config)}
        disabled={(!config.botToken || !config.channelId) && !config.webhookUrl || isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Creating...' : 'Create Slack Integration'}
      </Button>
    </div>
  );
}

function IntegrationDetails({ integration }: { integration: Integration }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <Label className="text-muted-foreground">Type</Label>
          <p className="font-medium capitalize">{integration.type}</p>
        </div>
        <div>
          <Label className="text-muted-foreground">Status</Label>
          <Badge variant={integration.isActive ? "default" : "secondary"}>
            {integration.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
        <div>
          <Label className="text-muted-foreground">Created</Label>
          <p className="font-medium">{new Date(integration.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      
      <div>
        <Label className="text-muted-foreground">Configuration</Label>
        <div className="mt-2 p-3 bg-muted rounded-lg">
          <pre className="text-xs">{JSON.stringify(integration.config, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}

function getIntegrationDescription(integration: Integration): string {
  switch (integration.type) {
    case 'github':
      return `Repository: ${integration.config.repository}`;
    case 'jira':
      return `Project: ${integration.config.project}`;
    case 'slack':
      return `Channel: ${integration.config.channelId || 'Webhook'}`;
    default:
      return 'External integration';
  }
}