import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EditIcon, ExternalLinkIcon, CheckIcon, PlusIcon } from "lucide-react";
import { type CascadeItem } from "@shared/schema";
import { CASCADE_LEVELS } from "@/lib/cascade-utils";

interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: CascadeItem | null;
  children: CascadeItem[];
  level: number;
}

export default function ItemDetailModal({
  isOpen,
  onClose,
  item,
  children,
  level
}: ItemDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (!item) return null;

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
        return "bg-red-100 text-red-700";
      case "high":
        return "bg-orange-100 text-orange-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "Never";
    return new Date(date).toLocaleDateString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-10 h-10 level-gradient-${level} rounded-lg flex items-center justify-center text-white font-medium`}>
                {currentLevel?.icon ? React.createElement(currentLevel.icon, { className: "w-5 h-5" }) : level}
              </div>
              <div>
                <DialogTitle className="text-xl">{item.title}</DialogTitle>
                <p className="text-sm text-gray-500">{item.id}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                <EditIcon className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-8">
          {/* Item Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">
                {currentLevel?.shortName} Details
              </h4>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <p className="text-gray-900">{item.description || "No description provided"}</p>
                </div>

                {item.metadata && typeof item.metadata === 'object' && !Array.isArray(item.metadata) && item.metadata !== null ? (
                  <div className="space-y-4">
                    {Object.entries(item.metadata as Record<string, unknown>).map(([key, value]) => {
                      if (key === 'title' || key === 'description') return null;
                      return (
                        <div key={key}>
                          <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </label>
                          <p className="text-gray-900">{String(value || "Not specified")}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Project Information</h4>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Status</span>
                  <Badge className={getStatusColor(item.status)}>
                    {item.status.replace("_", " ")}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Priority</span>
                  <Badge className={getPriorityColor(item.priority)}>
                    {item.priority}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Owner</span>
                  <span className="text-gray-900">{item.owner || "Unassigned"}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Created</span>
                  <span className="text-gray-900">{formatDate(item.createdAt)}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Last Updated</span>
                  <span className="text-gray-900">{formatDate(item.updatedAt)}</span>
                </div>
              </div>

              {/* Child Items */}
              {nextLevel && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="text-md font-semibold text-gray-900">
                      Child Items (Level {level + 1}: {nextLevel.shortName}s)
                    </h5>
                    <Button size="sm" variant="outline">
                      <PlusIcon className="w-4 h-4 mr-1" />
                      Add {nextLevel.shortName}
                    </Button>
                  </div>
                  
                  {children.length > 0 ? (
                    <div className="space-y-2">
                      {children.map((child) => (
                        <div
                          key={child.id}
                          className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-6 h-6 level-gradient-${level + 1} rounded text-white text-xs flex items-center justify-center font-medium`}>
                              {level + 1}
                            </div>
                            <span className="text-sm text-gray-900">{child.title}</span>
                          </div>
                          <ExternalLinkIcon className="w-4 h-4 text-gray-400" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">
                      No {nextLevel.shortName.toLowerCase()}s created yet.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="pt-8 border-t border-gray-200">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckIcon className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {currentLevel?.shortName} created
                    </p>
                    <span className="text-xs text-gray-500">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Initial {currentLevel?.shortName.toLowerCase()} creation
                  </p>
                </div>
              </div>

              {item.updatedAt && item.updatedAt !== item.createdAt && (
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <EditIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {currentLevel?.shortName} updated
                      </p>
                      <span className="text-xs text-gray-500">
                        {formatDate(item.updatedAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Details were modified
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
