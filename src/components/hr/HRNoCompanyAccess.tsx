
import { Header } from "@/components/hr/layout/Header";
import { AppUser } from "@/types/user";

interface HRNoCompanyAccessProps {
  user: AppUser;
}

export const HRNoCompanyAccess = ({ user }: HRNoCompanyAccessProps) => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            No Company Access
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            You don't have access to any companies yet. Please contact your administrator.
          </p>
        </div>
      </div>
    </div>
  );
};
