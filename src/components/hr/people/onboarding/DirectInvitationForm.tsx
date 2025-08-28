
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Send, Loader2, Eye } from 'lucide-react';
import { EmailPreviewModal } from './EmailPreviewModal';
import { useCompanyData } from '@/hooks/useCompanyData';

interface DirectInvitationFormProps {
  email: string;
  name: string;
  onEmailChange: (email: string) => void;
  onNameChange: (name: string) => void;
  onSendInvitation: () => void;
  loading: boolean;
  disabled?: boolean;
}

export const DirectInvitationForm = ({
  email,
  name,
  onEmailChange,
  onNameChange,
  onSendInvitation,
  loading,
  disabled
}: DirectInvitationFormProps) => {
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const { currentCompany } = useCompanyData();

  const handlePreviewClick = () => {
    console.log("🔍 DirectInvitationForm - currentCompany data:", {
      code: currentCompany?.code,
      name: currentCompany?.name,
      id: currentCompany?.id
    });
    setShowEmailPreview(true);
  };

  const handleSendFromPreview = () => {
    setShowEmailPreview(false);
    onSendInvitation();
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Direct Invitation
          </CardTitle>
          <CardDescription>
            The employee will receive a signup link and complete all their information during registration.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="direct-name">Employee Name</Label>
            <Input
              id="direct-name"
              placeholder="Enter employee's full name"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="direct-email">Email Address</Label>
            <Input
              id="direct-email"
              type="email"
              placeholder="Enter employee's email address"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
            />
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handlePreviewClick}
              disabled={!email || !name || disabled}
              className="flex-1"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview Email
            </Button>
            <Button
              onClick={onSendInvitation}
              disabled={loading || !email || !name || disabled}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending Invitation...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Invitation Link
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Email Preview Modal */}
      <EmailPreviewModal
        isOpen={showEmailPreview}
        onClose={() => setShowEmailPreview(false)}
        onSend={handleSendFromPreview}
        emailData={{
          email,
          firstName: name,
          lastName: '',
          companyCode: currentCompany?.code || 'GLOB002',
          companyName: currentCompany?.name || 'Global Manufacturing Ltd'
        }}
        isLoading={loading}
      />
    </>
  );
};
