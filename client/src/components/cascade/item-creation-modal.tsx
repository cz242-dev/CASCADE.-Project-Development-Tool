import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type InsertCascadeItem, type CascadeItem, type User } from "@shared/schema";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, SparklesIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface LevelConfig {
  name: string;
  shortName: string;
  description: string;
  addPrompt: string;
  fields: {
    name: string;
    label: string;
    type: "text" | "textarea" | "select";
    required?: boolean;
    placeholder?: string;
    options?: string[];
  }[];
}

interface ItemCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  level: number;
  levelConfig?: LevelConfig;
  parentId?: string;
}

export default function ItemCreationModal({
  isOpen,
  onClose,
  projectId,
  level,
  levelConfig,
  parentId
}: ItemCreationModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch users for responsible/assignedTo dropdown
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  // Fetch parent items for the current level
  const { data: parentItems = [] } = useQuery<CascadeItem[]>({
    queryKey: ["/api/projects", projectId, "items", "level", level - 1],
    enabled: level > 1 && !!projectId,
  });
  
  const [formData, setFormData] = useState<Record<string, any>>({
    title: "",
    description: "",
    priority: "medium",
    owner: "",
    status: "active",
    parentId: parentId || "",
    assignedTo: "",
    dueDate: null,
    startDate: null
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: InsertCascadeItem) => {
      const response = await apiRequest("POST", "/api/items", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `${levelConfig?.shortName || "Item"} created successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "items"] });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to create ${levelConfig?.shortName || "item"}: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const generateWithAI = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await apiRequest("POST", "/api/ai/generate-item", {
        prompt,
        level,
        levelConfig: levelConfig?.name,
        projectId
      });
      return response.json();
    },
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, ...data }));
      toast({
        title: "AI Generated",
        description: "Item details filled by AI!",
      });
    },
    onError: (error) => {
      toast({
        title: "AI Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      priority: "medium",
      owner: "",
      status: "active",
      parentId: parentId || "",
      assignedTo: "",
      dueDate: null,
      startDate: null
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const itemData: InsertCascadeItem = {
      projectId,
      level,
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      owner: formData.owner,
      status: formData.status,
      parentId: formData.parentId || parentId,
      assignedTo: formData.assignedTo || undefined,
      dueDate: formData.dueDate ? formData.dueDate : undefined,
      startDate: formData.startDate ? formData.startDate : undefined,
      metadata: { ...formData },
      position: 0
    };

    createItemMutation.mutate(itemData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Create New {levelConfig?.shortName || "Item"}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const prompt = `Generate a comprehensive ${levelConfig?.shortName || "item"} based on title: "${formData.title}"`;
                generateWithAI.mutate(prompt);
              }}
              disabled={generateWithAI.isPending || !formData.title}
              className="ml-2"
            >
              <SparklesIcon className="h-4 w-4 mr-1" />
              AI Generate
            </Button>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Standard Fields */}
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => updateFormData("title", e.target.value)}
              placeholder={`Brief, descriptive title of the ${levelConfig?.shortName?.toLowerCase() || "item"}`}
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateFormData("description", e.target.value)}
              placeholder={`Describe the ${levelConfig?.shortName?.toLowerCase() || "item"} in detail...`}
              rows={4}
            />
          </div>

          {/* Level-specific fields */}
          {levelConfig?.fields?.map((field) => (
            <div key={field.name}>
              <Label htmlFor={field.name}>
                {field.label} {field.required && "*"}
              </Label>
              
              {field.type === "text" && (
                <Input
                  id={field.name}
                  value={formData[field.name] || ""}
                  onChange={(e) => updateFormData(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                />
              )}
              
              {field.type === "textarea" && (
                <Textarea
                  id={field.name}
                  value={formData[field.name] || ""}
                  onChange={(e) => updateFormData(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  rows={3}
                  required={field.required}
                />
              )}
              
              {field.type === "select" && field.options && (
                <Select
                  value={formData[field.name] || ""}
                  onValueChange={(value) => updateFormData(field.name, value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={field.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ))}

          {/* Standard metadata fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => updateFormData("priority", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="owner">Owner</Label>
              <Input
                id="owner"
                value={formData.owner}
                onChange={(e) => updateFormData("owner", e.target.value)}
                placeholder="Who is responsible?"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="assignedTo">Responsible</Label>
              <Select
                value={formData.assignedTo}
                onValueChange={(value) => updateFormData("assignedTo", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select responsible person" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.username || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="parentId">Parent {levelConfig?.shortName || "Item"}</Label>
              <Select
                value={formData.parentId}
                onValueChange={(value) => updateFormData("parentId", value)}
                disabled={level <= 1}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parent item" />
                </SelectTrigger>
                <SelectContent>
                  {parentItems.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.startDate ? format(new Date(formData.startDate), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.startDate}
                    onSelect={(date) => updateFormData("startDate", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.dueDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.dueDate ? format(new Date(formData.dueDate), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.dueDate}
                    onSelect={(date) => updateFormData("dueDate", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createItemMutation.isPending}>
              {createItemMutation.isPending ? "Creating..." : `Create ${levelConfig?.shortName || "Item"}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
