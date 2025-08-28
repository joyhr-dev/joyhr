
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  Calendar, 
  ClipboardList,
  FileText
} from "lucide-react";

export const navItemConfig = [
  { 
    id: "dashboard", 
    labelKey: 'nav.dashboard', 
    icon: LayoutDashboard, 
    gradient: "from-blue-500 to-cyan-500",
    hoverGradient: "from-blue-600 to-cyan-600",
    shadowColor: "shadow-blue-500/20"
  },
  { 
    id: "people", 
    labelKey: 'nav.people', 
    icon: Users, 
    gradient: "from-emerald-500 to-teal-500",
    hoverGradient: "from-emerald-600 to-teal-600",
    shadowColor: "shadow-emerald-500/20"
  },
  { 
    id: "payroll", 
    labelKey: 'nav.payroll', 
    icon: DollarSign, 
    gradient: "from-amber-500 to-orange-500",
    hoverGradient: "from-amber-600 to-orange-600",
    shadowColor: "shadow-amber-500/20"
  },
  { 
    id: "attendance", 
    labelKey: 'nav.attendance', 
    icon: Calendar, 
    gradient: "from-purple-500 to-indigo-500",
    hoverGradient: "from-purple-600 to-indigo-600",
    shadowColor: "shadow-purple-500/20"
  },
  { 
    id: "leave", 
    labelKey: 'nav.leave', 
    icon: ClipboardList, 
    gradient: "from-rose-500 to-pink-500",
    hoverGradient: "from-rose-600 to-pink-600",
    shadowColor: "shadow-rose-500/20"
  },
  { 
    id: "reporting", 
    labelKey: 'nav.reporting', 
    icon: FileText, 
    gradient: "from-indigo-500 to-blue-500",
    hoverGradient: "from-indigo-600 to-blue-600",
    shadowColor: "shadow-indigo-500/20"
  }
];
