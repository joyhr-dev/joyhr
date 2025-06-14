
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  X, 
  Search, 
  BookOpen, 
  Users, 
  Calculator, 
  Calendar, 
  Settings,
  ChevronRight,
  HelpCircle
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface HelpGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const helpSections = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: BookOpen,
    articles: [
      { title: 'Welcome to JOY HR Portal', content: 'Learn the basics of navigating the HR portal and accessing your information.' },
      { title: 'Setting up your profile', content: 'Complete your profile information and preferences.' },
      { title: 'Understanding your dashboard', content: 'Overview of dashboard widgets and key metrics.' }
    ]
  },
  {
    id: 'people-management',
    title: 'People Management',
    icon: Users,
    articles: [
      { title: 'Adding new employees', content: 'Step-by-step guide to onboarding new team members.' },
      { title: 'Managing employee records', content: 'Update and maintain employee information.' },
      { title: 'Employee onboarding process', content: 'Complete guide to the onboarding workflow.' }
    ]
  },
  {
    id: 'leave-management',
    title: 'Leave Management',
    icon: Calendar,
    articles: [
      { title: 'Applying for leave', content: 'How to submit leave requests and track status.' },
      { title: 'Approving leave requests', content: 'Manager guide to reviewing and approving leave.' },
      { title: 'Leave balance tracking', content: 'Understanding your leave entitlements and balances.' }
    ]
  },
  {
    id: 'payroll',
    title: 'Payroll Management',
    icon: Calculator,
    articles: [
      { title: 'Payroll processing', content: 'Monthly payroll calculation and processing steps.' },
      { title: 'Salary components', content: 'Understanding basic salary, allowances, and deductions.' },
      { title: 'Payroll reports', content: 'Generate and export payroll reports and summaries.' }
    ]
  },
  {
    id: 'settings',
    title: 'Settings & Configuration',
    icon: Settings,
    articles: [
      { title: 'Account settings', content: 'Manage your account preferences and security.' },
      { title: 'Language and theme', content: 'Customize language and appearance settings.' },
      { title: 'Notification preferences', content: 'Configure notification settings and alerts.' }
    ]
  }
];

export const HelpGuide = ({ isOpen, onClose }: HelpGuideProps) => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  const filteredSections = helpSections.filter(section =>
    section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    section.articles.some(article => 
      article.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (!isOpen) return null;

  const renderMainView = () => (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          placeholder="Search help articles..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="space-y-3">
        {filteredSections.map((section) => {
          const IconComponent = section.icon;
          return (
            <Card key={section.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent 
                className="p-4 flex items-center justify-between"
                onClick={() => setSelectedSection(section.id)}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-gray-100">
                      {section.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {section.articles.length} articles
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex items-center space-x-2 mb-2">
          <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-medium text-gray-900 dark:text-gray-100">Need more help?</h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
          Can't find what you're looking for? Contact our support team.
        </p>
        <Button variant="outline" size="sm">
          Contact Support
        </Button>
      </div>
    </div>
  );

  const renderSectionView = () => {
    const section = helpSections.find(s => s.id === selectedSection);
    if (!section) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedSection(null)}>
            ← Back
          </Button>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {section.title}
          </h2>
        </div>

        <div className="space-y-3">
          {section.articles.map((article, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent 
                className="p-4"
                onClick={() => setSelectedArticle(article)}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">
                    {article.title}
                  </h3>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {article.content.substring(0, 100)}...
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const renderArticleView = () => {
    if (!selectedArticle) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedArticle(null)}>
            ← Back
          </Button>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {selectedArticle.title}
          </h2>
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {selectedArticle.content}
            </p>
            
            <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                Quick Tips
              </h4>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <li>• Use keyboard shortcuts to navigate faster</li>
                <li>• Save frequently used filters as bookmarks</li>
                <li>• Enable notifications for important updates</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
      <div 
        className="fixed right-4 top-16 w-96 max-h-[80vh] bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <Card className="border-0 shadow-none h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-lg">{t('help')}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
            {selectedArticle ? renderArticleView() : 
             selectedSection ? renderSectionView() : 
             renderMainView()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
