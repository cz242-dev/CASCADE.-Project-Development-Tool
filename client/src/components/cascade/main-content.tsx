import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchIcon, FilterIcon, ListIcon, LayoutGridIcon, PlusIcon, HomeIcon } from "lucide-react";
import { type Project, type CascadeItem } from "@shared/schema";
import { CASCADE_LEVELS } from "@/lib/cascade-utils";
import ItemCard from "./item-card";
import LevelProgress from "./level-progress";
import ItemCreationModal from "./item-creation-modal";
import ItemDetailModal from "./item-detail-modal";

interface MainContentProps {
  project?: Project;
  level: number;
  items: CascadeItem[];
  allItems: CascadeItem[];
  isLoading: boolean;
  onLevelChange: (level: number) => void;
}

export default function MainContent({
  project,
  level,
  items,
  allItems,
  isLoading,
  onLevelChange
}: MainContentProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CascadeItem | null>(null);

  const currentLevel = CASCADE_LEVELS[level - 1];
  const filteredItems = items.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleItemClick = (item: CascadeItem) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  const getItemChildren = (itemId: string) => {
    return allItems.filter(item => item.parentId === itemId);
  };

  const getParentItems = (currentLevel: number) => {
    return allItems.filter(item => item.level === currentLevel - 1);
  };

  const getLevelProgress = () => {
    const total = items.length;
    const completed = items.filter(item => item.status === "completed").length;
    const inProgress = items.filter(item => item.status === "in_progress").length;
    const blocked = items.filter(item => item.status === "blocked").length;
    
    return {
      total,
      completed,
      inProgress,
      blocked,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  };

  const progress = getLevelProgress();

  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Project Selected</h2>
          <p className="text-gray-600">Select a project from the sidebar to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col min-h-0">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-4 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
              Level {level}: {currentLevel?.name}
            </h2>
            <span className={`px-2 py-1 level-gradient-${level} text-white rounded-full text-xs sm:text-sm font-medium flex-shrink-0`}>
              {items.length} Items
            </span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 flex-wrap">
            {/* Search Bar */}
            <div className="relative">
              <Input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 sm:w-64 pl-10"
              />
              <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>

            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="h-8 w-8 p-0"
              >
                <ListIcon className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="h-8 w-8 p-0"
              >
                <LayoutGridIcon className="w-4 h-4" />
              </Button>
            </div>

            {/* Filter Menu */}
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <FilterIcon className="w-4 h-4" />
            </Button>

            {/* Add Item Button */}
            <Button onClick={() => setShowCreateModal(true)} size="sm" className="hidden sm:flex">
              <PlusIcon className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>
        </div>

        {/* Breadcrumb Navigation */}
        <nav className="mt-2 flex items-center space-x-1 text-sm text-gray-500 overflow-x-auto">
          <HomeIcon className="w-4 h-4 flex-shrink-0" />
          <span className="mx-1">/</span>
          <span className="text-blue-600 hover:underline cursor-pointer truncate">
            {project.name}
          </span>
          <span className="mx-1">/</span>
          <span className="text-gray-900 truncate">{currentLevel?.name}</span>
        </nav>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6">
        {/* Level Progress Bar */}
        <LevelProgress
          level={level}
          progress={progress}
          levelName={currentLevel?.name || "Unknown Level"}
        />

        {/* Items Grid/List */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`${viewMode === "grid" 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" 
            : "space-y-3"
          } mt-4`}>
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                level={level}
                children={getItemChildren(item.id)}
                onClick={() => handleItemClick(item)}
                viewMode={viewMode}
              />
            ))}

            {/* Add Item Card */}
            <div
              className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer group"
              onClick={() => setShowCreateModal(true)}
            >
              <div className="p-4 flex flex-col items-center justify-center h-full min-h-[180px] sm:min-h-[200px]">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-200 group-hover:bg-blue-100 rounded-lg flex items-center justify-center mb-3 transition-colors">
                  <PlusIcon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
                <h4 className="text-sm sm:text-base font-medium text-gray-600 group-hover:text-blue-600 transition-colors text-center">
                  Add New {currentLevel?.shortName || "Item"}
                </h4>
                <p className="text-xs sm:text-sm text-gray-500 text-center mt-1">
                  {currentLevel?.addPrompt || "Create a new item for this level"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Hierarchy Visualization */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Cascade Flow Visualization</h3>

          <div className="overflow-x-auto pb-2">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-max px-1">
              {/* Show current level and a few around it */}
              {[level - 1, level, level + 1].filter(l => l >= 1 && l <= 15).map((l, index) => {
                const isCurrentLevel = l === level;
                const levelItems = allItems.filter(item => item.level === l);
                const opacity = isCurrentLevel ? "opacity-100" : index === 0 ? "opacity-75" : "opacity-50";

                return (
                  <div key={l} className="flex items-center">
                    <div className={`text-center ${opacity}`}>
                      <div
                        className={`w-12 h-12 sm:w-14 md:w-16 level-gradient-${l} rounded-lg sm:rounded-xl flex items-center justify-center text-white text-sm sm:text-base md:text-lg font-bold mb-1 sm:mb-2 cursor-pointer hover:scale-105 transition-transform`}
                        onClick={() => onLevelChange(l)}
                      >
                        {l}
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-gray-900 max-w-[80px] sm:max-w-[100px] truncate">
                        {CASCADE_LEVELS[l - 1]?.name}
                      </div>
                      <div className="text-xs text-gray-500">{levelItems.length} items</div>
                    </div>
                    {index < 2 && (
                      <div className="mx-2 sm:mx-3">
                        <div className="w-4 sm:w-6 md:w-8 h-0.5 bg-gray-300"></div>
                        <div className="w-0 h-0 border-l-2 sm:border-l-3 border-l-gray-300 border-t-1 border-b-1 border-t-transparent border-b-transparent ml-3 sm:ml-4 md:ml-7 -mt-0.5"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ItemCreationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        projectId={project.id}
        level={level}
        levelConfig={currentLevel}
      />

      <ItemDetailModal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        item={selectedItem}
        children={selectedItem ? getItemChildren(selectedItem.id) : []}
        level={level}
      />
    </main>
  );
}
