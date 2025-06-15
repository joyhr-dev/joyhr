
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Building2, ChevronDown, Plus } from "lucide-react";
import { Company, UserCompanyAccess } from "@/hooks/useCompanyData";

interface CompanySelectorProps {
  currentCompany: Company | null;
  userCompanies: UserCompanyAccess[];
  onCompanySwitch: (company: Company) => void;
  onCreateCompany?: () => void;
}

export const CompanySelector = ({ 
  currentCompany, 
  userCompanies, 
  onCompanySwitch,
  onCreateCompany 
}: CompanySelectorProps) => {
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'hr_admin':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatRoleName = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'Admin';
      case 'hr_admin':
        return 'HR';
      default:
        return 'Employee';
    }
  };

  if (!currentCompany) {
    return (
      <div className="flex items-center space-x-2">
        <Building2 className="w-5 h-5 text-gray-400" />
        <span className="text-sm text-gray-500">No company selected</span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center space-x-2">
          <Building2 className="w-4 h-4" />
          <span className="max-w-32 truncate">{currentCompany.name}</span>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Switch Company</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {userCompanies.map((userCompany) => {
          if (!userCompany.company) return null;
          
          const isActive = currentCompany.id === userCompany.company.id;
          
          return (
            <DropdownMenuItem
              key={userCompany.company.id}
              className={`flex items-center justify-between ${isActive ? 'bg-blue-50 dark:bg-blue-950' : ''}`}
              onClick={() => onCompanySwitch(userCompany.company!)}
            >
              <div className="flex flex-col">
                <span className="font-medium">{userCompany.company.name}</span>
                <span className="text-xs text-gray-500">{userCompany.company.code}</span>
              </div>
              <Badge className={getRoleBadgeColor(userCompany.role)}>
                {formatRoleName(userCompany.role)}
              </Badge>
            </DropdownMenuItem>
          );
        })}
        
        {onCreateCompany && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onCreateCompany}>
              <Plus className="w-4 h-4 mr-2" />
              Create Company
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
