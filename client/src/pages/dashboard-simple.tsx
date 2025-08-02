import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Sidebar from "@/components/cascade/sidebar";
import MainContent from "@/components/cascade/main-content";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";
import { AiInsightsPanel } from "@/components/ai/ai-insights-simple";
import { TeamsManagement } from "@/components/teams/teams-management";
import { Header } from "@/components/branding/header";
import { type Project, type CascadeItem } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Plus, LogOut, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import CreateProjectModal from "@/components/project/create-project-modal";
import { useAuth } from "@/lib/auth";

export default function Dashboard() {
  const { projectId } = useParams<{ projectId?: string }>();
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projectId || null);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const { user, logout } = useAuth();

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
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {currentProject?.name || "Dashboard"}
              </h1>
              {currentProject && (
                <p className="text-gray-600 dark:text-gray-400">
                  {currentProject.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={() => setCreateProjectOpen(true)} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{user?.username}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => logout()}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-x-hidden">
          <Tabs defaultValue="cascade" className="flex flex-col h-full">
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="cascade">Cascade View</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
                <TabsTrigger value="teams">Teams</TabsTrigger>
                <TabsTrigger value="integrations">Integrations</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-x-hidden">
              <TabsContent value="cascade" className="flex-1 h-full m-0">
                <MainContent
                  project={currentProject}
                  level={selectedLevel}
                  items={items}
                  allItems={allItems}
                  isLoading={itemsLoading}
                  onLevelChange={setSelectedLevel}
                />
              </TabsContent>

              <TabsContent value="analytics" className="flex-1 p-6 space-y-6 overflow-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Analytics</h2>
                </div>
                {selectedProjectId && <AnalyticsDashboard projectId={selectedProjectId} />}
              </TabsContent>

              <TabsContent value="ai-insights" className="flex-1 p-6 space-y-6 overflow-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">AI Insights</h2>
                </div>
                {selectedProjectId && <AiInsightsPanel projectId={selectedProjectId} />}
              </TabsContent>

              <TabsContent value="teams" className="flex-1 p-6 space-y-6 overflow-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Teams</h2>
                </div>
                {selectedProjectId && <TeamsManagement projectId={selectedProjectId} />}
              </TabsContent>

              <TabsContent value="integrations" className="flex-1 p-6 space-y-6 overflow-auto">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Integrations</h2>
                </div>
                <div className="grid gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium">GitHub Integration</h3>
                    <p className="text-sm text-muted-foreground">Sync with GitHub repositories for automated tracking</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium">Jira Integration</h3>
                    <p className="text-sm text-muted-foreground">Connect with Jira for issue tracking</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium">Slack Integration</h3>
                    <p className="text-sm text-muted-foreground">Get notifications in Slack channels</p>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
      
      <CreateProjectModal 
        open={createProjectOpen} 
        onOpenChange={setCreateProjectOpen} 
      />
    </div>
  );
}