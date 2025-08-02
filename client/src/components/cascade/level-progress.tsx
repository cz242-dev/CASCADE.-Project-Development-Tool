import { Progress } from "@/components/ui/progress";

interface LevelProgressProps {
  level: number;
  progress: {
    total: number;
    completed: number;
    inProgress: number;
    blocked: number;
    percentage: number;
  };
  levelName: string;
}

export default function LevelProgress({ level, progress, levelName }: LevelProgressProps) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900">Level Progress</h3>
        <span className="text-sm text-gray-500">
          {progress.completed} of {progress.total} complete ({progress.percentage}%)
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
        <div 
          className={`level-gradient-${level} h-3 rounded-full transition-all duration-500`}
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
      
      <div className="flex justify-between text-xs text-gray-500">
        <span>In Progress: {progress.inProgress}</span>
        <span>Completed: {progress.completed}</span>
        <span>Blocked: {progress.blocked}</span>
      </div>
    </div>
  );
}
