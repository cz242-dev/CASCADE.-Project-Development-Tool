import { useState } from "react";
import { branding } from '@/lib/branding';
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Podcast, ChevronRightIcon, ExpandIcon, PlusIcon } from "lucide-react";
import { type Project, type CascadeItem } from "@shared/schema";
import { CASCADE_LEVELS } from "@/lib/cascade-utils";

interface SidebarProps {
  projects: Project[];
  selectedProjectId: string | null;
  onProjectSelect: (projectId: string) => void;
  selectedLevel: number;
  onLevelSelect: (level: number) => void;
  allItems: CascadeItem[];
  isLoading: boolean;
}

export default function Sidebar({
  projects,
  selectedProjectId,
  onProjectSelect,
  selectedLevel,
  onLevelSelect,
  allItems,
  isLoading
}: SidebarProps) {
  const [showCreateProject, setShowCreateProject] = useState(false);

  const currentProject = projects.find(p => p.id === selectedProjectId);
  
  // Calculate stats
  const totalItems = allItems.length;
  const completedItems = allItems.filter(item => item.status === "completed").length;
  const blockedItems = allItems.filter(item => item.status === "blocked").length;
  const completedPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const getItemCountByLevel = (level: number) => {
    return allItems.filter(item => item.level === level).length;
  };

  const getLevelGradientClass = (level: number) => {
    const gradients = [
      "level-gradient-1", "level-gradient-2", "level-gradient-3", "level-gradient-4",
      "level-gradient-5", "level-gradient-6", "level-gradient-7", "level-gradient-8",
      "level-gradient-9", "level-gradient-10", "level-gradient-11", "level-gradient-12",
      "level-gradient-13", "level-gradient-14", "level-gradient-15"
    ];
    return gradients[level - 1] || "bg-gray-400";
  };

  const getLevelBadgeClass = (level: number) => {
    const badges = [
      "bg-red-100 text-red-700", "bg-orange-100 text-orange-700", "bg-yellow-100 text-yellow-700",
      "bg-lime-100 text-lime-700", "bg-green-100 text-green-700", "bg-teal-100 text-teal-700",
      "bg-cyan-100 text-cyan-700", "bg-blue-100 text-blue-700", "bg-indigo-100 text-indigo-700",
      "bg-violet-100 text-violet-700", "bg-purple-100 text-purple-700", "bg-pink-100 text-pink-700",
      "bg-rose-100 text-rose-700", "bg-emerald-100 text-emerald-700", "bg-gray-100 text-gray-700"
    ];
    return badges[level - 1] || "bg-gray-100 text-gray-700";
  };

  return (
    <aside className="w-80 sidebar bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="cascade-gradient text-white p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
            <img src={branding.logo.src} alt={branding.logo.alt} className="h-16 w-16 object-contain"></img>
          </div>
          <div>
            <h1 className="text-xl font-bold">{branding.name}</h1>
            <p className="text-sm opacity-90">{branding.tagline}</p>
          </div>
        </div>

        {/* Project Selector */}
        <div className="relative project-selector">
          <label htmlFor="">
          <Select  value={selectedProjectId || ""} onValueChange={onProjectSelect}>
            <SelectTrigger className="w-full bg-white bg-opacity-20 border-white border-opacity-30 focus:ring-white focus:ring-opacity-50">
              <SelectValue placeholder={isLoading ? "Loading projects..." : "Select a project"} />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
              <SelectItem value="new-project" onClick={() => setShowCreateProject(true)}>
                + New Project
              </SelectItem>
            </SelectContent>
          </Select>
          </label>
        </div>
      </div>

      {/* Quick Stats */}
      {currentProject && (
        <div className="p-4 border-b border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{totalItems}</div>
              <div className="text-xs text-gray-500">Total Items</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{completedPercentage}%</div>
              <div className="text-xs text-gray-500">Complete</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-500">{blockedItems}</div>
              <div className="text-xs text-gray-500">Blocked</div>
            </div>
          </div>
        </div>
      )}

      {/* Cascade Levels Navigation */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">CASCADE LEVELS</h3>
            <Button variant="ghost" size="sm">
              <ExpandIcon className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-1">
            {CASCADE_LEVELS.map((level, index) => {
              const levelNumber = index + 1;
              const itemCount = getItemCountByLevel(levelNumber);
              const isSelected = selectedLevel === levelNumber;

              return (
                <div key={levelNumber} className="group">
                  <div
                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      isSelected ? "bg-blue-50 border border-blue-200" : "hover:bg-gray-50"
                    }`}
                    onClick={() => onLevelSelect(levelNumber)}
                  >
                    <div className={`w-8 h-8 ${getLevelGradientClass(levelNumber)} rounded-lg flex items-center justify-center text-white text-sm font-medium`}>
                      {levelNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{level.name}</div>
                      <div className="text-xs text-gray-500">{level.description}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${getLevelBadgeClass(levelNumber)}`}>
                        {itemCount}
                      </span>
                      <ChevronRightIcon className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-gray-200">
        <Button className="w-full" onClick={() => setShowCreateProject(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
