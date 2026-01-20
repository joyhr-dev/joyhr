
import { useState, useEffect } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Building2, ChevronDown, Plus, Shield } from "lucide-react";
import { Company, UserCompanyAccess } from "@/types/company";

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
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);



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
      case 'system_admin':
        return 'System Admin';
      default:
        return 'Employee';
    }
  };

  const handleCompanyClick = (company: Company) => {
    if (currentCompany && company.id !== currentCompany.id) {
      // For now, switch directly without confirmation
      onCompanySwitch(company);
    } else if (!currentCompany) {
      onCompanySwitch(company);
    }
    // If same company clicked, do nothing
  };

  const confirmCompanySwitch = () => {
    if (selectedCompany) {
      onCompanySwitch(selectedCompany);
    }
    setShowConfirmDialog(false);
    setSelectedCompany(null);
  };

  const cancelCompanySwitch = () => {
    setShowConfirmDialog(false);
    setSelectedCompany(null);
  };

  // For system_admin users, show a special selector that allows them to choose any company
  const isSystemAdmin = userCompanies.some(uc => uc.role === 'system_admin');
  
  if (isSystemAdmin) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="flex items-center space-x-2">
            <Building2 className="w-4 h-4" />
            <span className="max-w-32 truncate">
              {currentCompany ? currentCompany.name : "Select Company"}
            </span>
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-red-600" />
            <span>System Administration</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {userCompanies.map((userCompany) => {
            if (!userCompany.company) return null;
            
            const isActive = currentCompany?.id === userCompany.company.id;
            
            return (
              <DropdownMenuItem
                key={userCompany.company.id}
                className={`flex items-center justify-between ${isActive ? 'bg-blue-50 dark:bg-blue-950' : ''}`}
                onClick={() => handleCompanyClick(userCompany.company!)}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{userCompany.company.name}</span>
                  <span className="text-xs text-gray-500">{userCompany.company.code}</span>
                </div>
                <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
                  Global Access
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
  }

  if (!currentCompany) {
    return (
      <div className="flex items-center space-x-2">
        <Building2 className="w-5 h-5 text-gray-400" />
        <span className="text-sm text-gray-500">No company selected</span>
      </div>
    );
  }

  return (
    <>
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
                onClick={() => handleCompanyClick(userCompany.company!)}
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

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Switch Company?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to switch from <strong>{currentCompany.name}</strong> to <strong>{selectedCompany?.name}</strong>? 
              This will change your current workspace and all data will be filtered to the new company context.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelCompanySwitch}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmCompanySwitch}>
              Switch Company
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
