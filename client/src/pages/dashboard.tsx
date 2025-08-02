import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Sidebar from "@/components/cascade/sidebar";
import MainContent from "@/components/cascade/main-content";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";
import { AiInsightsPanel } from "@/components/ai/ai-insights-simple";
import { type Project, type CascadeItem } from "@shared/schema";

export default function Dashboard() {
  const { projectId } = useParams<{ projectId?: string }>();
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projectId || null);

  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: items = [], isLoading: itemsLoading } = useQuery<CascadeItem[]>({
    queryKey: ["/api/projects", selectedProjectId, "items", "level", selectedLevel],
    enabled: !!selectedProjectId,
  });

  const { data: allItems = [] } = useQuery<CascadeItem[]>({
    queryKey: ["/api/projects", selectedProjectId, "items"],
    enabled: !!selectedProjectId,
  });

  // Set default project if none selected and projects are loaded
  if (!selectedProjectId && projects.length > 0 && !projectsLoading) {
    setSelectedProjectId(projects[0].id);
  }

  const currentProject = projects.find(p => p.id === selectedProjectId);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar
        projects={projects}
        selectedProjectId={selectedProjectId}
        onProjectSelect={setSelectedProjectId}
        selectedLevel={selectedLevel}
        onLevelSelect={setSelectedLevel}
        allItems={allItems}
        isLoading={projectsLoading}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Tabs defaultValue="cascade" className="h-full flex flex-col">
          <div className="border-b bg-white dark:bg-gray-900 px-6 py-3">
            <TabsList className="grid w-full max-w-2xl grid-cols-5">
              <TabsTrigger value="cascade">Cascade</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="insights">AI Insights</TabsTrigger>
              <TabsTrigger value="integrations">Integrations</TabsTrigger>
              <TabsTrigger value="realtime">Team</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-x-hidden">
            <TabsContent value="cascade" className="h-full m-0">
              <div className="flex h-full">
                <MainContent
                  project={currentProject}
                  level={selectedLevel}
                  items={items}
                  allItems={allItems}
                  isLoading={itemsLoading}
                  onLevelChange={setSelectedLevel}
                />
                {/* Real-time panel */}
                {selectedProjectId && (
                  <div className="w-80 border-l bg-white dark:bg-gray-900 p-4 overflow-y-auto">
                    <div className="text-muted-foreground">Real-time panel coming soon</div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="h-full m-0 p-6 overflow-y-auto">
              {selectedProjectId ? (
                <AnalyticsDashboard projectId={selectedProjectId} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">Select a project to view analytics</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="insights" className="h-full m-0 p-6 overflow-y-auto">
              {selectedProjectId ? (
                <AiInsightsPanel projectId={selectedProjectId} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">Select a project to view AI insights</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="integrations" className="h-full m-0 p-6 overflow-y-auto">
              {selectedProjectId ? (
                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Integrations</h2>
                    <p className="text-muted-foreground">
                      Integration features coming soon
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">Select a project to manage integrations</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="realtime" className="h-full m-0 p-6 overflow-y-auto">
              {selectedProjectId ? (
                <div className="max-w-2xl mx-auto space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Team Collaboration</h2>
                    <p className="text-muted-foreground">
                      Real-time collaboration features for your team
                    </p>
                  </div>
                  <div className="text-muted-foreground">Team collaboration panel coming soon</div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">Select a project to view team collaboration</p>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
