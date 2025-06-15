
import { Badge } from "@/components/ui/badge";
import { Building2, Globe, Phone, Mail } from "lucide-react";
import { Company } from "@/hooks/useCompanyData";

interface CompanyHeaderProps {
  company: Company;
  userRole?: string;
}

export const CompanyHeader = ({ company, userRole }: CompanyHeaderProps) => {
  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'company_admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'hr_admin':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatRoleName = (role?: string) => {
    switch (role) {
      case 'company_admin':
        return 'Company Administrator';
      case 'hr_admin':
        return 'HR Administrator';
      default:
        return 'Employee';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            {company.logo_url ? (
              <img 
                src={company.logo_url} 
                alt={`${company.name} logo`}
                className="w-10 h-10 rounded-lg object-cover"
              />
            ) : (
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-300" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {company.name}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {company.code}
              </p>
            </div>
          </div>
          
          {userRole && (
            <Badge className={getRoleBadgeColor(userRole)}>
              {formatRoleName(userRole)}
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
          {company.website && (
            <div className="flex items-center space-x-1">
              <Globe className="w-4 h-4" />
              <span>{company.website}</span>
            </div>
          )}
          {company.phone && (
            <div className="flex items-center space-x-1">
              <Phone className="w-4 h-4" />
              <span>{company.phone}</span>
            </div>
          )}
          {company.email && (
            <div className="flex items-center space-x-1">
              <Mail className="w-4 h-4" />
              <span>{company.email}</span>
            </div>
          )}
        </div>
      </div>

      {company.description && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          {company.description}
        </p>
      )}
    </div>
  );
};
