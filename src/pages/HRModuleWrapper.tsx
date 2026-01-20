import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Home } from 'lucide-react';
import HRApp from './HRApp';

export default function HRModuleWrapper() {
  const navigate = useNavigate();
  const location = useLocation();

  const getModuleTitle = () => {
    const path = location.pathname;
    if (path.includes('/people')) return 'People Management';
    if (path.includes('/leave')) return 'Leave Management';
    if (path.includes('/attendance')) return 'Attendance Management';
    if (path.includes('/settings')) return 'Settings';
    return 'HR Module';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/hr')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Button>
            <div className="h-6 w-px bg-gray-300" />
            <h1 className="text-lg font-semibold text-gray-900">
              {getModuleTitle()}
            </h1>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/hr')}
            className="flex items-center space-x-2"
          >
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Button>
        </div>
      </div>

      {/* HR App Content */}
      <div className="flex-1">
        <HRApp />
      </div>
    </div>
  );
}









