import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AiInsightsPanelProps {
  projectId: string;
}

export function AiInsightsPanel({ projectId }: AiInsightsPanelProps) {
  const mockInsights = [
    {
      id: '1',
      type: 'risk_assessment',
      title: 'Potential Bottleneck Detected',
      description: 'Level 3 items have been delayed consistently. Consider redistributing workload.',
      priority: 'medium',
      confidence: 85
    },
    {
      id: '2', 
      type: 'recommendation',
      title: 'Optimize Team Velocity',
      description: 'Breaking down large items into smaller chunks could improve completion rate by 15%.',
      priority: 'high',
      confidence: 92
    },
    {
      id: '3',
      type: 'prediction',
      title: 'Project Timeline Forecast',
      description: 'At current velocity, project completion is estimated for next month.',
      priority: 'low',
      confidence: 78
    }
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            AI Insights
            <Badge variant="outline">Beta</Badge>
          </CardTitle>
          <CardDescription>
            AI-powered analysis and recommendations for your project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockInsights.map((insight) => (
              <div key={insight.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">{insight.title}</h4>
                  <Badge variant={insight.priority === 'high' ? 'default' : 'secondary'}>
                    {insight.priority}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span>Confidence: {insight.confidence}%</span>
                  <Button size="sm" variant="outline">
                    Apply Suggestion
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}