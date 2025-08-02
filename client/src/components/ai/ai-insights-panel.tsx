import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Target, Zap, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface AiInsightsPanelProps {
  projectId: string;
}

interface Insight {
  id: string;
  type: 'risk_assessment' | 'recommendation' | 'prediction' | 'optimization';
  content: {
    title: string;
    description: string;
    actionable: boolean;
    priority: 'low' | 'medium' | 'high' | 'critical';
    data: any;
  };
  confidence: number;
  isRead: boolean;
  generatedAt: string;
}

const InsightIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'risk_assessment':
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    case 'recommendation':
      return <Lightbulb className="h-4 w-4 text-blue-500" />;
    case 'prediction':
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    case 'optimization':
      return <Target className="h-4 w-4 text-purple-500" />;
    default:
      return <Brain className="h-4 w-4" />;
  }
};

const PriorityBadge = ({ priority }: { priority: string }) => {
  const variants = {
    low: 'secondary',
    medium: 'outline',
    high: 'default',
    critical: 'destructive'
  } as const;

  return (
    <Badge variant={variants[priority as keyof typeof variants] || 'secondary'}>
      {priority}
    </Badge>
  );
};

export function AiInsightsPanel({ projectId }: AiInsightsPanelProps) {
  const queryClient = useQueryClient();

  const { data: insights, isLoading } = useQuery({
    queryKey: ['/api/projects', projectId, 'insights'],
    enabled: !!projectId
  });

  const { data: weeklyReport } = useQuery({
    queryKey: ['/api/projects', projectId, 'insights', 'weekly-report'],
    enabled: !!projectId
  });

  const generateInsightsMutation = useMutation({
    mutationFn: () => apiRequest(`/api/projects/${projectId}/insights`, {
      method: 'POST'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'insights'] });
    }
  });

  const markAsReadMutation = useMutation({
    mutationFn: (insightId: string) => apiRequest(`/api/insights/${insightId}/read`, {
      method: 'PATCH'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'insights'] });
    }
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

  const unreadInsights = insights?.filter((insight: Insight) => !insight.isRead) || [];
  const criticalInsights = insights?.filter((insight: Insight) => insight.content.priority === 'critical') || [];
  const actionableInsights = insights?.filter((insight: Insight) => insight.content.actionable) || [];

  return (
    <div className="space-y-6">
      {/* Header with Generate Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          <h2 className="text-lg font-semibold">AI Insights</h2>
        </div>
        <Button 
          onClick={() => generateInsightsMutation.mutate()}
          disabled={generateInsightsMutation.isPending}
          size="sm"
        >
          <Zap className="h-4 w-4 mr-2" />
          {generateInsightsMutation.isPending ? 'Generating...' : 'Generate Insights'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Unread Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadInsights.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Critical Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalInsights.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Actionable Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{actionableInsights.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Report */}
      {weeklyReport && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Report</CardTitle>
            <CardDescription>AI-generated project summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{weeklyReport.summary.healthScore}</div>
                <div className="text-sm text-muted-foreground">Health Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{weeklyReport.summary.velocity}</div>
                <div className="text-sm text-muted-foreground">Velocity</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{weeklyReport.summary.completionRate.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Completion</div>
              </div>
            </div>

            {weeklyReport.recommendations.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Key Recommendations</h4>
                <ul className="space-y-1">
                  {weeklyReport.recommendations.map((rec: string, index: number) => (
                    <li key={index} className="text-sm text-muted-foreground">• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Insights Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="critical">Critical</TabsTrigger>
          <TabsTrigger value="actionable">Actionable</TabsTrigger>
          <TabsTrigger value="unread">Unread</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <InsightsList 
            insights={insights || []} 
            onMarkAsRead={markAsReadMutation.mutate} 
          />
        </TabsContent>

        <TabsContent value="critical">
          <InsightsList 
            insights={criticalInsights} 
            onMarkAsRead={markAsReadMutation.mutate} 
          />
        </TabsContent>

        <TabsContent value="actionable">
          <InsightsList 
            insights={actionableInsights} 
            onMarkAsRead={markAsReadMutation.mutate} 
          />
        </TabsContent>

        <TabsContent value="unread">
          <InsightsList 
            insights={unreadInsights} 
            onMarkAsRead={markAsReadMutation.mutate} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InsightsList({ 
  insights, 
  onMarkAsRead 
}: { 
  insights: Insight[]; 
  onMarkAsRead: (id: string) => void;
}) {
  if (insights.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-32">
          <p className="text-muted-foreground">No insights available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <ScrollArea className="h-96">
      <div className="space-y-4">
        {insights.map((insight) => (
          <Card key={insight.id} className={!insight.isRead ? 'border-primary' : ''}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <InsightIcon type={insight.type} />
                  <CardTitle className="text-base">{insight.content.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={insight.content.priority} />
                  <Badge variant="outline" className="text-xs">
                    {insight.confidence}% confidence
                  </Badge>
                  {!insight.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onMarkAsRead(insight.id)}
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                {insight.content.description}
              </p>
              
              {insight.content.actionable && insight.content.data?.recommendation && (
                <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                    Recommendation
                  </h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    {insight.content.data.recommendation}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                <span className="capitalize">{insight.type.replace('_', ' ')}</span>
                <span>{new Date(insight.generatedAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}