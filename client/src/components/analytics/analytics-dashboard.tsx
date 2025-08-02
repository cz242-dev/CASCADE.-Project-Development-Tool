import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AnalyticsDashboardProps {
  projectId: string;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

export function AnalyticsDashboard({ projectId }: AnalyticsDashboardProps) {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/projects', projectId, 'analytics'],
    enabled: !!projectId
  });

  const { data: health } = useQuery({
    queryKey: ['/api/projects', projectId, 'health'],
    enabled: !!projectId
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="h-48 animate-pulse bg-muted" />
        ))}
      </div>
    );
  }

  // Mock data for demo purposes
  const currentMetrics = {
    completionRate: 65.4,
    velocity: 8,
    blockedItems: 3,
    totalItems: 24,
    avgTimeToComplete: 4.2,
    levelDistribution: { 1: 2, 2: 3, 3: 5, 4: 4, 5: 3, 6: 2, 7: 1, 8: 2, 9: 1, 10: 1, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0 },
    priorityDistribution: { low: 8, medium: 12, high: 3, critical: 1 },
    ownerWorkload: { "John Doe": 8, "Jane Smith": 6, "Bob Johnson": 4, "Unassigned": 6 }
  };

  const mockHealth = {
    score: 78,
    status: 'good' as const,
    issues: ['3 items blocked', 'Velocity below target'],
    recommendations: ['Address blocking issues', 'Redistribute workload']
  };

  const trends = {
    completionRate: { current: 65.4, change: 2.3, trend: 'up' as const },
    velocity: { current: 8, change: 1, trend: 'up' as const }
  };

  const insights = [
    "High velocity team - great momentum!",
    "Level 3 has the most active items",
    "Consider redistributing work more evenly"
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentMetrics.completionRate.toFixed(1)}%</div>
            <Progress value={currentMetrics.completionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              +{Math.abs(trends.completionRate.change).toFixed(1)}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Velocity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentMetrics.velocity}</div>
            <p className="text-xs text-muted-foreground">items/week</p>
            <p className="text-xs text-muted-foreground mt-1">
              +{Math.abs(trends.velocity.change)} from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentMetrics.blockedItems}</div>
            <p className="text-xs text-muted-foreground">
              {((currentMetrics.blockedItems / currentMetrics.totalItems) * 100).toFixed(1)}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time to Complete</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentMetrics.avgTimeToComplete.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">days</p>
          </CardContent>
        </Card>
      </div>

      {/* Project Health */}
      {health && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Project Health
              <Badge variant={
                health.status === 'excellent' ? 'default' :
                health.status === 'good' ? 'secondary' :
                health.status === 'warning' ? 'outline' : 'destructive'
              }>
                {health.status}
              </Badge>
            </CardTitle>
            <CardDescription>Overall project health score: {health.score}/100</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={health.score} className="mb-4" />
            {health.issues.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Issues</h4>
                {health.issues.map((issue, index) => (
                  <div key={index} className="text-sm text-red-600 dark:text-red-400">
                    • {issue}
                  </div>
                ))}
              </div>
            )}
            {health.recommendations.length > 0 && (
              <div className="space-y-2 mt-4">
                <h4 className="text-sm font-medium text-muted-foreground">Recommendations</h4>
                {health.recommendations.map((rec, index) => (
                  <div key={index} className="text-sm text-blue-600 dark:text-blue-400">
                    • {rec}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Detailed Analytics */}
      <Tabs defaultValue="distribution" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="workload">Workload</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Level Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Level Distribution</CardTitle>
                <CardDescription>Items across cascade levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(currentMetrics.levelDistribution).map(([level, count]) => (
                    <div key={level} className="flex items-center gap-3">
                      <div className="w-12 text-sm font-medium">L{level}</div>
                      <div className="flex-1">
                        <Progress 
                          value={(count / Math.max(...Object.values(currentMetrics.levelDistribution))) * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="w-8 text-sm text-muted-foreground">{count}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Priority Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Priority Distribution</CardTitle>
                <CardDescription>Items by priority level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(currentMetrics.priorityDistribution).map(([priority, count]) => (
                    <div key={priority} className="flex items-center gap-3">
                      <div className="w-16 text-sm font-medium capitalize">{priority}</div>
                      <div className="flex-1">
                        <Progress 
                          value={(count / Math.max(...Object.values(currentMetrics.priorityDistribution))) * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="w-8 text-sm text-muted-foreground">{count}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Team Workload</CardTitle>
              <CardDescription>Items assigned per team member</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(currentMetrics.ownerWorkload).map(([owner, count]) => (
                  <div key={owner} className="flex items-center gap-3">
                    <div className="w-24 text-sm font-medium truncate">{owner === 'Unassigned' ? 'Unassigned' : owner}</div>
                    <div className="flex-1">
                      <Progress 
                        value={(count / Math.max(...Object.values(currentMetrics.ownerWorkload))) * 100} 
                        className="h-2"
                      />
                    </div>
                    <div className="w-8 text-sm text-muted-foreground">{count}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          {insights && insights.length > 0 ? (
            <div className="grid gap-4">
              {insights.map((insight, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-base">{insight}</CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-48">
                <p className="text-muted-foreground">No insights available yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}