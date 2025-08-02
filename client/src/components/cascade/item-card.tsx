import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EditIcon, ArrowDownIcon, PlusIcon } from "lucide-react";
import { type CascadeItem } from "@shared/schema";
import { CASCADE_LEVELS } from "@/lib/cascade-utils";

interface ItemCardProps {
  item: CascadeItem;
  level: number;
  children: CascadeItem[];
  onClick: () => void;
  viewMode: "grid" | "list";
}

export default function ItemCard({ item, level, children, onClick, viewMode }: ItemCardProps) {
  const currentLevel = CASCADE_LEVELS[level - 1];
  const nextLevel = CASCADE_LEVELS[level];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      case "blocked":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "text-red-600";
      case "high":
        return "text-orange-600";
      case "medium":
        return "text-yellow-600";
      case "low":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "Never";
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - new Date(date).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return new Date(date).toLocaleDateString();
  };

  if (viewMode === "list") {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer group p-4" onClick={onClick}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className={`w-10 h-10 level-gradient-${level} rounded-lg flex items-center justify-center text-white font-medium`}>
              {currentLevel?.icon ? React.createElement(currentLevel.icon, { className: "w-5 h-5" }) : level}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 truncate">{item.title}</h4>
              <p className="text-sm text-gray-600 truncate">{item.description}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge className={getStatusColor(item.status)}>
              {item.status.replace("_", " ")}
            </Badge>
            <span className={`text-sm ${getPriorityColor(item.priority)}`}>
              {item.priority}
            </span>
            <span className="text-sm text-gray-500">
              {formatDate(item.updatedAt)}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                // Handle edit
              }}
            >
              <EditIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer group" onClick={onClick}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 level-gradient-${level} rounded-lg flex items-center justify-center text-white font-medium`}>
              {currentLevel?.icon ? React.createElement(currentLevel.icon, { className: "w-5 h-5" }) : level}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{item.title}</h4>
              <p className="text-sm text-gray-500">{item.id}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(item.status)}>
              {item.status.replace("_", " ")}
            </Badge>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle edit
                }}
              >
                <EditIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-4 line-clamp-3">{item.description}</p>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <span>{item.owner || "Unassigned"}</span>
            <span className={getPriorityColor(item.priority)}>
              {item.priority} Priority
            </span>
          </div>
          <span>Updated {formatDate(item.updatedAt)}</span>
        </div>

        {/* Child Items Indicator */}
        {nextLevel && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Child Items</span>
              <div className="flex items-center space-x-2">
                {children.length > 0 ? (
                  <>
                    <Badge className={`text-xs bg-orange-100 text-orange-700`}>
                      {children.length} {nextLevel.shortName}s
                    </Badge>
                    <ArrowDownIcon className="w-4 h-4 text-orange-500" />
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle create child item
                    }}
                  >
                    <PlusIcon className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
