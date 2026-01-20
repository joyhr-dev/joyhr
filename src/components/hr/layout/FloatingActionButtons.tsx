
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Plus, 
  UserPlus, 
  Calendar, 
  Clock, 
  Calculator,
  X,
  ChevronUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface FloatingActionButtonsProps {
  user: User;
  onAddEmployee: () => void;
  onQuickLeave: () => void;
  onClockIn: () => void;
  onQuickPayroll: () => void;
}

export const FloatingActionButtons = ({ 
  user, 
  onAddEmployee, 
  onQuickLeave, 
  onClockIn, 
  onQuickPayroll 
}: FloatingActionButtonsProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();

  const actions = [
    {
      icon: UserPlus,
      label: "Add Employee",
      action: onAddEmployee,
      color: "bg-blue-500 hover:bg-blue-600",
      show: user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin'
    },
    {
      icon: Calendar,
      label: "Quick Leave Request",
      action: onQuickLeave,
      color: "bg-green-500 hover:bg-green-600",
      show: true
    },
    {
      icon: Clock,
      label: "Clock In/Out",
      action: onClockIn,
      color: "bg-purple-500 hover:bg-purple-600",
      show: true
    },
    {
      icon: Calculator,
      label: "Quick Payroll",
      action: onQuickPayroll,
      color: "bg-orange-500 hover:bg-orange-600",
      show: user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin'
    }
  ];

  const visibleActions = actions.filter(action => action.show);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Expanded Action Buttons */}
      {isExpanded && (
        <div className="flex flex-col gap-3 mb-4">
          {visibleActions.map((action, index) => (
            <Card 
              key={index}
              className="p-0 shadow-lg hover:shadow-xl transition-shadow animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Button
                onClick={() => {
                  action.action();
                  setIsExpanded(false);
                }}
                className={`${action.color} text-white w-12 h-12 rounded-full p-0 group relative`}
                size="icon"
              >
                <action.icon className="w-5 h-5" />
                <span className="absolute right-16 bg-gray-900 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {action.label}
                </span>
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Main Toggle Button */}
      <Card className="p-0 shadow-lg hover:shadow-xl transition-shadow">
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`${
            isExpanded 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-blue-600 hover:bg-blue-700'
          } text-white w-14 h-14 rounded-full p-0 transition-all duration-300`}
          size="icon"
        >
          {isExpanded ? (
            <X className="w-6 h-6" />
          ) : (
            <Plus className="w-6 h-6" />
          )}
        </Button>
      </Card>
    </div>
  );
};
