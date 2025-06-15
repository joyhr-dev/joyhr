
import React from "react";
import { cn } from "@/lib/utils";

interface NavigationItem {
  id: string;
  label: string;
  icon: any;
  gradient: string;
  hoverGradient: string;
  shadowColor: string;
}

interface SidebarNavItemProps {
  item: NavigationItem;
  isActive: boolean;
  onClick: (id: string) => void;
}

export const SidebarNavItem = ({ item, isActive, onClick }: SidebarNavItemProps) => {
  const Icon = item.icon;

  return (
    <button
      onClick={() => onClick(item.id)}
      className={cn(
        "w-full text-left p-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
        "hover:shadow-lg hover:scale-[1.02] transform",
        isActive
          ? `bg-gradient-to-r ${item.gradient} shadow-lg ${item.shadowColor} scale-[1.02]`
          : "bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800/70 hover:shadow-md"
      )}
    >
      {/* Hover gradient effect */}
      {!isActive && (
        <div className={cn(
          "absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-xl",
          `bg-gradient-to-r ${item.gradient}`
        )}></div>
      )}
      
      <div className="relative z-10 flex items-center space-x-3">
        <div className={cn(
          "p-2 rounded-lg transition-all duration-300",
          isActive 
            ? "bg-white/20 shadow-lg backdrop-blur-sm" 
            : `bg-gradient-to-br ${item.gradient} opacity-90 group-hover:opacity-100 shadow-sm ${item.shadowColor}`
        )}>
          <Icon className={cn(
            "w-5 h-5 transition-all duration-300",
            isActive 
              ? "text-white" 
              : "text-white"
          )} />
        </div>
        <span className={cn(
          "font-medium text-sm transition-colors duration-300",
          isActive 
            ? "text-white" 
            : "text-slate-700 dark:text-slate-200 group-hover:text-slate-800 dark:group-hover:text-slate-100"
        )}>
          {item.label}
        </span>
      </div>

      {/* Active indicator */}
      {isActive && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="w-2 h-2 bg-white rounded-full shadow-lg animate-pulse"></div>
        </div>
      )}
    </button>
  );
};
