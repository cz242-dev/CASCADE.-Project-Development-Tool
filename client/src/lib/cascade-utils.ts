import { User, Target, ClipboardList, Building, Package, Container, Zap, BookOpen, Book, Cog, CheckSquare, Wrench, RefreshCw, Search, Bug } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface CascadeLevel {
  name: string;
  shortName: string;
  description: string;
  icon: LucideIcon;
  addPrompt: string;
  fields: Array<{
    name: string;
    label: string;
    type: 'textarea' | 'text' | 'select';
    placeholder?: string;
    required?: boolean;
    options?: string[];
  }>;
}

export const CASCADE_LEVELS: CascadeLevel[] = [
  {
    name: "User → Problem",
    shortName: "Problem",
    description: "Define core problems",
    icon: User,
    addPrompt: "Identify a new user problem to solve",
    fields: [
      {
        name: "userProfile",
        label: "User Profile (Who, When, Where)",
        type: "textarea" as const,
        placeholder: "Describe the user - role, context, experience level...",
        required: false
      },
      {
        name: "problemDescription",
        label: "The Problem",
        type: "textarea" as const,
        placeholder: "What exactly isn't working? Impact? Frequency?",
        required: true
      },
      {
        name: "successCriteria",
        label: "Success Looks Like",
        type: "textarea" as const,
        placeholder: "What would the user say if this problem was completely solved?",
        required: false
      },
      {
        name: "currentWorkaround",
        label: "Current Workaround",
        type: "textarea" as const,
        placeholder: "How do they handle it now?",
        required: false
      }
    ]
  },
  {
    name: "Project → Goal",
    shortName: "Goal",
    description: "Set clear objectives",
    icon: Target,
    addPrompt: "Define a project goal",
    fields: [
      {
        name: "outcome",
        label: "Desired Outcome",
        type: "textarea" as const,
        placeholder: "What specific outcome will solve the user problem?",
        required: true
      },
      {
        name: "metrics",
        label: "Success Metrics",
        type: "textarea" as const,
        placeholder: "How will you measure success?",
        required: false
      }
    ]
  },
  {
    name: "ProjectData → Plan",
    shortName: "Plan",
    description: "Detailed planning",
    icon: ClipboardList,
    addPrompt: "Create a detailed plan",
    fields: [
      {
        name: "approach",
        label: "Approach",
        type: "textarea" as const,
        placeholder: "How will you achieve the goal?",
        required: true
      },
      {
        name: "timeline",
        label: "Timeline",
        type: "text" as const,
        placeholder: "Expected duration or deadline",
        required: false
      },
      {
        name: "resources",
        label: "Required Resources",
        type: "textarea" as const,
        placeholder: "What resources are needed?",
        required: false
      }
    ]
  },
  {
    name: "Structure → Program",
    shortName: "Program",
    description: "System architecture",
    icon: Building,
    addPrompt: "Design system structure",
    fields: [
      {
        name: "architecture",
        label: "System Architecture",
        type: "textarea" as const,
        placeholder: "How will the system be structured?",
        required: true
      },
      {
        name: "components",
        label: "Key Components",
        type: "textarea" as const,
        placeholder: "What are the main components?",
        required: false
      }
    ]
  },
  {
    name: "Module → Package",
    shortName: "Package",
    description: "Modular breakdown",
    icon: Package,
    addPrompt: "Create a module package",
    fields: [
      {
        name: "functionality",
        label: "Core Functionality",
        type: "textarea" as const,
        placeholder: "What does this module do?",
        required: true
      },
      {
        name: "dependencies",
        label: "Dependencies",
        type: "textarea" as const,
        placeholder: "What does this module depend on?",
        required: false
      }
    ]
  },
  {
    name: "Unit → Container",
    shortName: "Container",
    description: "Containerization",
    icon: Container,
    addPrompt: "Define container unit",
    fields: [
      {
        name: "containerSpec",
        label: "Container Specification",
        type: "textarea" as const,
        placeholder: "Container configuration and requirements",
        required: true
      }
    ]
  },
  {
    name: "Service → Provision",
    shortName: "Service",
    description: "Service definition",
    icon: Zap,
    addPrompt: "Create a service",
    fields: [
      {
        name: "serviceType",
        label: "Service Type",
        type: "select" as const,
        options: ["API", "Web Service", "Background Service", "Database Service", "Other"],
        required: true
      },
      {
        name: "endpoints",
        label: "Endpoints/Interface",
        type: "textarea" as const,
        placeholder: "Define service endpoints or interface",
        required: false
      }
    ]
  },
  {
    name: "Epic → Collection",
    shortName: "Epic",
    description: "Work organization",
    icon: BookOpen,
    addPrompt: "Organize work into epic",
    fields: [
      {
        name: "scope",
        label: "Epic Scope",
        type: "textarea" as const,
        placeholder: "What work is included in this epic?",
        required: true
      },
      {
        name: "deliverables",
        label: "Key Deliverables",
        type: "textarea" as const,
        placeholder: "What will be delivered?",
        required: false
      }
    ]
  },
  {
    name: "Story → Subject",
    shortName: "Story",
    description: "User stories",
    icon: Book,
    addPrompt: "Write a user story",
    fields: [
      {
        name: "userStory",
        label: "User Story",
        type: "textarea" as const,
        placeholder: "As a [user], I want [goal] so that [benefit]",
        required: true
      },
      {
        name: "acceptanceCriteria",
        label: "Acceptance Criteria",
        type: "textarea" as const,
        placeholder: "When is this story complete?",
        required: false
      }
    ]
  },
  {
    name: "Function → Implementation",
    shortName: "Function",
    description: "Technical implementation",
    icon: Cog,
    addPrompt: "Implement a function",
    fields: [
      {
        name: "functionSpec",
        label: "Function Specification",
        type: "textarea" as const,
        placeholder: "What does this function do?",
        required: true
      },
      {
        name: "parameters",
        label: "Parameters",
        type: "text" as const,
        placeholder: "Input parameters",
        required: false
      },
      {
        name: "returnValue",
        label: "Return Value",
        type: "text" as const,
        placeholder: "What does it return?",
        required: false
      }
    ]
  },
  {
    name: "Task → Resolvent",
    shortName: "Task",
    description: "Specific tasks",
    icon: CheckSquare,
    addPrompt: "Create a task",
    fields: [
      {
        name: "taskDetails",
        label: "Task Details",
        type: "textarea" as const,
        placeholder: "What needs to be done?",
        required: true
      },
      {
        name: "estimatedEffort",
        label: "Estimated Effort",
        type: "text" as const,
        placeholder: "How long will this take?",
        required: false
      }
    ]
  },
  {
    name: "Object → Update",
    shortName: "Object",
    description: "Code objects",
    icon: Wrench,
    addPrompt: "Create code object",
    fields: [
      {
        name: "objectType",
        label: "Object Type",
        type: "select" as const,
        options: ["Class", "Function", "Component", "Module", "Configuration", "Other"],
        required: true
      },
      {
        name: "implementation",
        label: "Implementation Notes",
        type: "textarea" as const,
        placeholder: "Implementation details",
        required: false
      }
    ]
  },
  {
    name: "Changes → Result",
    shortName: "Change",
    description: "Track changes",
    icon: RefreshCw,
    addPrompt: "Document a change",
    fields: [
      {
        name: "changeDescription",
        label: "Change Description",
        type: "textarea" as const,
        placeholder: "What was changed?",
        required: true
      },
      {
        name: "impact",
        label: "Impact",
        type: "textarea" as const,
        placeholder: "What is the impact of this change?",
        required: false
      }
    ]
  },
  {
    name: "Issue → Resolution",
    shortName: "Issue",
    description: "Issue tracking",
    icon: Search,
    addPrompt: "Report an issue",
    fields: [
      {
        name: "issueType",
        label: "Issue Type",
        type: "select" as const,
        options: ["Bug", "Performance", "Usability", "Security", "Other"],
        required: true
      },
      {
        name: "reproduction",
        label: "Steps to Reproduce",
        type: "textarea" as const,
        placeholder: "How to reproduce this issue?",
        required: false
      },
      {
        name: "expectedBehavior",
        label: "Expected Behavior",
        type: "textarea" as const,
        placeholder: "What should happen instead?",
        required: false
      }
    ]
  },
  {
    name: "Bug → Fix",
    shortName: "Bug",
    description: "Bug fixes",
    icon: Bug,
    addPrompt: "Report a bug",
    fields: [
      {
        name: "bugDescription",
        label: "Bug Description",
        type: "textarea" as const,
        placeholder: "Describe the bug in detail",
        required: true
      },
      {
        name: "severity",
        label: "Severity",
        type: "select" as const,
        options: ["Low", "Medium", "High", "Critical"],
        required: true
      },
      {
        name: "fixApproach",
        label: "Fix Approach",
        type: "textarea" as const,
        placeholder: "How should this be fixed?",
        required: false
      }
    ]
  }
];

export function getLevelConfig(level: number) {
  return CASCADE_LEVELS[level - 1];
}

export function getNextLevel(level: number) {
  return level < 15 ? CASCADE_LEVELS[level] : null;
}

export function getPreviousLevel(level: number) {
  return level > 1 ? CASCADE_LEVELS[level - 2] : null;
}
