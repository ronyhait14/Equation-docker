"use client";

import { Clock, Copy, Mic } from "lucide-react";
import { motion } from "framer-motion";

interface Activity {
  id: string;
  title: string;
  status: "completed" | "processing" | "pending";
  timestamp: string;
  reportId?: string;
  ticker?: string;
}

interface ActivityFeedProps {
  activities: Activity[];
  onActivityClick?: (activity: Activity) => void;
}

function ProcessingWave() {
  return (
    <div className="flex items-center gap-0.5 h-6">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-0.5 bg-blue-400 rounded-full animate-pulse-wave"
          style={{
            height: `${Math.random() * 16 + 8}px`,
            animationDelay: `${i * 0.05}s`,
          }}
        />
      ))}
      <div className="ml-2 w-5 h-5 rounded-full border-2 border-gray-200 border-t-blue-500 animate-spin" />
    </div>
  );
}

function ActivityCard({ activity, onClick }: { activity: Activity; onClick?: () => void }) {
  const isCompleted = activity.status === "completed";
  const isProcessing = activity.status === "processing";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className={`bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5 ${onClick ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-[15px] mb-2">
            {activity.title}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            {isCompleted && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                Completed
              </span>
            )}
            {isProcessing && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                Processing
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-gray-400">
          <Clock className="w-4 h-4" />
          <span className="text-xs">{activity.timestamp}</span>
        </div>
      </div>
      
      <div className="mt-4 flex items-center justify-between">
        {isProcessing ? (
          <ProcessingWave />
        ) : (
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Copy className="w-4 h-4 text-gray-500" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Mic className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        )}
        
        {isCompleted && activity.reportId && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClick?.();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            View Full Analysis
          </button>
        )}
      </div>
    </motion.div>
  );
}

export function ActivityFeed({ activities, onActivityClick }: ActivityFeedProps) {
  return (
    <div className="flex-1 p-6 overflow-auto">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Recent Agent Activity
      </h2>
      
      <div className="space-y-4">
        {activities.map((activity) => (
          <ActivityCard 
            key={activity.id} 
            activity={activity} 
            onClick={onActivityClick ? () => onActivityClick(activity) : undefined}
          />
        ))}
        
        {activities.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>No recent activity. Run an agent to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
