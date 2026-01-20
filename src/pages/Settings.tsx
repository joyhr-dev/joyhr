import { useAuth } from "@/hooks/useUnifiedAuth";
import { Settings as SettingsComponent } from "@/components/hr/layout/Settings";
import { Header } from "@/components/hr/layout/Header";
import { useHRAppState } from "@/hooks/useHRAppState";
import { useCompanyData } from "@/hooks/useCompanyData";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const { profile, userRole } = useAuth();
  const { user } = useHRAppState();
  const { currentCompany } = useCompanyData();
  const navigate = useNavigate();

  // Create user object with companyId for Settings component
  const settingsUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    department: user.department,
    position: user.position,
    companyId: currentCompany?.id || null
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header user={user} />
      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Back to App Button */}
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => navigate('/app')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to App</span>
            </Button>
          </div>
          
          <SettingsComponent user={settingsUser} />
        </div>
      </main>
    </div>
  );
};

export default Settings;
