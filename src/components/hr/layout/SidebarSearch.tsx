import React, { useState, useRef, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { navItemConfig } from "./navConfig";
import { AppUser } from "@/types/user";
import { cn } from "@/lib/utils";

interface SearchResult {
  id: string;
  label: string;
  type: "main" | "sub";
  parentId?: string;
  parentLabel?: string;
  icon?: any;
  onSelect: () => void;
}

interface SidebarSearchProps {
  user: AppUser;
  activeTab: string;
  onTabChange: (tab: string) => void;
  peopleSubTab?: string;
  onPeopleSubTabChange?: (subTab: string) => void;
  leaveSubTab?: string;
  onLeaveSubTabChange?: (subTab: string) => void;
  attendanceSubTab?: string;
  onAttendanceSubTabChange?: (subTab: string) => void;
  payrollSubTab?: string;
  onPayrollSubTabChange?: (subTab: string) => void;
  companySettingsSubTab?: string;
  onCompanySettingsSubTabChange?: (subTab: string) => void;
}

export const SidebarSearch = ({
  user,
  activeTab,
  onTabChange,
  peopleSubTab,
  onPeopleSubTabChange,
  leaveSubTab,
  onLeaveSubTabChange,
  attendanceSubTab,
  onAttendanceSubTabChange,
  payrollSubTab,
  onPayrollSubTabChange,
  companySettingsSubTab,
  onCompanySettingsSubTabChange,
}: SidebarSearchProps) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';

  // Filter results based on search query
  useEffect(() => {
    // Get all searchable items
    const getAllSearchableItems = (): SearchResult[] => {
      const items: SearchResult[] = [];

      // Main navigation items
      navItemConfig.forEach((item) => {
        items.push({
          id: item.id,
          label: t(item.labelKey),
          type: "main",
          icon: item.icon,
          onSelect: () => {
            onTabChange(item.id);
            setSearchQuery("");
            setIsOpen(false);
            
            // Reset sub-tabs when switching main tabs
            if (item.id === "people" && onPeopleSubTabChange) {
              onPeopleSubTabChange("overview");
            }
            if (item.id === "leave" && onLeaveSubTabChange) {
              onLeaveSubTabChange("dashboard");
            }
            if (item.id === "attendance" && onAttendanceSubTabChange) {
              onAttendanceSubTabChange("dashboard");
            }
            if (item.id === "payroll" && onPayrollSubTabChange) {
              onPayrollSubTabChange("dashboard");
            }
          },
        });

      // Sub-menu items for each main item
      if (item.id === "people") {
        const subItems = [
          { id: "overview", label: "Overview & Analytics" },
          { id: "directory", label: "Employee Directory" },
        ];
        if (isAdmin) {
          subItems.push({ id: "onboarding", label: "Add Employee" });
        }
        subItems.forEach((subItem) => {
          items.push({
            id: `${item.id}-${subItem.id}`,
            label: subItem.label,
            type: "sub",
            parentId: item.id,
            parentLabel: t(item.labelKey),
            icon: item.icon,
            onSelect: () => {
              onTabChange(item.id);
              if (onPeopleSubTabChange) {
                onPeopleSubTabChange(subItem.id);
              }
              setSearchQuery("");
              setIsOpen(false);
            },
          });
        });
      }

      if (item.id === "leave") {
        const subItems = [
          { id: "dashboard", label: "Dashboard" },
          { id: "reports", label: "Reports" },
        ];
        if (isAdmin) {
          subItems.splice(1, 0, 
            { id: "administration", label: "Administration" },
            { id: "configuration", label: "Configuration" }
          );
        }
        subItems.forEach((subItem) => {
          items.push({
            id: `${item.id}-${subItem.id}`,
            label: subItem.label,
            type: "sub",
            parentId: item.id,
            parentLabel: t(item.labelKey),
            icon: item.icon,
            onSelect: () => {
              onTabChange(item.id);
              if (onLeaveSubTabChange) {
                onLeaveSubTabChange(subItem.id);
              }
              setSearchQuery("");
              setIsOpen(false);
            },
          });
        });
      }

      if (item.id === "attendance") {
        const subItems = [
          { id: "dashboard", label: "Dashboard" },
          { id: "timesheets", label: "Timesheets" },
          { id: "reports", label: "Reports" },
        ];
        if (isAdmin) {
          subItems.splice(2, 0, { id: "approvals", label: "Approvals" });
          subItems.push({ id: "settings", label: "Settings" });
        }
        subItems.forEach((subItem) => {
          items.push({
            id: `${item.id}-${subItem.id}`,
            label: subItem.label,
            type: "sub",
            parentId: item.id,
            parentLabel: t(item.labelKey),
            icon: item.icon,
            onSelect: () => {
              onTabChange(item.id);
              if (onAttendanceSubTabChange) {
                onAttendanceSubTabChange(subItem.id);
              }
              setSearchQuery("");
              setIsOpen(false);
            },
          });
        });
      }

      if (item.id === "payroll") {
        const subItems = [
          { id: "dashboard", label: "Dashboard" },
          { id: "payslips", label: "Payslips" },
          { id: "reports", label: "Reports" },
        ];
        if (isAdmin) {
          subItems.splice(1, 0, { id: "processing", label: "Run Payroll" });
          subItems.push({ id: "settings", label: "Settings" });
        }
        subItems.forEach((subItem) => {
          items.push({
            id: `${item.id}-${subItem.id}`,
            label: subItem.label,
            type: "sub",
            parentId: item.id,
            parentLabel: t(item.labelKey),
            icon: item.icon,
            onSelect: () => {
              onTabChange(item.id);
              if (onPayrollSubTabChange) {
                onPayrollSubTabChange(subItem.id);
              }
              setSearchQuery("");
              setIsOpen(false);
            },
          });
        });
      }
    });

    // Admin items
    if (isAdmin) {
      items.push({
        id: "users",
        label: t('nav.users'),
        type: "main",
        onSelect: () => {
          onTabChange("users");
          setSearchQuery("");
          setIsOpen(false);
        },
      });

      items.push({
        id: "company-settings",
        label: t('nav.company-settings'),
        type: "main",
        onSelect: () => {
          onTabChange("company-settings");
          if (onCompanySettingsSubTabChange) {
            onCompanySettingsSubTabChange("company-info");
          }
          setSearchQuery("");
          setIsOpen(false);
        },
      });

      // Company settings sub-items
      if (isAdmin) {
        const companySettingsSubItems = [
          { id: "company-info", label: "Company Info" },
          { id: "departments", label: "Departments" },
          { id: "working-hours", label: "Working Hours" },
          { id: "manageable-lists", label: "Lists & Options" },
        ];
        companySettingsSubItems.forEach((subItem) => {
          items.push({
            id: `company-settings-${subItem.id}`,
            label: subItem.label,
            type: "sub",
            parentId: "company-settings",
            parentLabel: t('nav.company-settings'),
            onSelect: () => {
              onTabChange("company-settings");
              if (onCompanySettingsSubTabChange) {
                onCompanySettingsSubTabChange(subItem.id);
              }
              setSearchQuery("");
              setIsOpen(false);
            },
          });
        });
      }

      if (user.role === 'system_admin') {
        items.push({
          id: "system-management",
          label: "System Management",
          type: "main",
          onSelect: () => {
            onTabChange("system-management");
            setSearchQuery("");
            setIsOpen(false);
          },
        });

        items.push({
          id: "company-management",
          label: "Company Management",
          type: "main",
          onSelect: () => {
            onTabChange("company-management");
            setSearchQuery("");
            setIsOpen(false);
          },
        });
      }
    }

      return items;
    };

    if (searchQuery.trim() === "") {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const allItems = getAllSearchableItems();
    const query = searchQuery.toLowerCase().trim();
    
    const filtered = allItems.filter((item) => {
      const labelMatch = item.label.toLowerCase().includes(query);
      const parentMatch = item.parentLabel?.toLowerCase().includes(query);
      const combinedMatch = `${item.parentLabel || ""} ${item.label}`.toLowerCase().includes(query);
      
      return labelMatch || parentMatch || combinedMatch;
    });

    setResults(filtered);
    setIsOpen(filtered.length > 0);
  }, [
    searchQuery,
    user,
    activeTab,
    t,
    isAdmin,
    onTabChange,
    onPeopleSubTabChange,
    onLeaveSubTabChange,
    onAttendanceSubTabChange,
    onPayrollSubTabChange,
    onCompanySettingsSubTabChange,
  ]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleClear = () => {
    setSearchQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={searchRef} className="relative mb-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search functions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) {
              setIsOpen(true);
            }
          }}
          className="pl-9 pr-9 bg-white/70 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200/60 dark:border-gray-700/50 focus:border-blue-500 dark:focus:border-blue-400"
        />
        {searchQuery && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-80 overflow-y-auto">
          <div className="p-2">
            {results.map((result) => {
              const Icon = result.icon;
              return (
                <button
                  key={result.id}
                  onClick={result.onSelect}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-all duration-200",
                    "hover:bg-gray-100 dark:hover:bg-gray-700",
                    "flex items-center space-x-3"
                  )}
                >
                  {Icon && (
                    <div className="p-1.5 rounded-md bg-gray-100 dark:bg-gray-700">
                      <Icon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {result.label}
                    </div>
                    {result.type === "sub" && result.parentLabel && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {result.parentLabel}
                      </div>
                    )}
                  </div>
                  {result.type === "sub" && (
                    <span className="text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                      Sub
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

