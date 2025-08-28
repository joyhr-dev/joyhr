import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Send, Eye, X, Edit3 } from 'lucide-react';

interface EmailPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: () => void;
  emailData: {
    email: string;
    firstName: string;
    lastName: string;
    companyCode: string;
    companyName: string;
  };
  isLoading?: boolean;
}

export const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({
  isOpen,
  onClose,
  onSend,
  emailData,
  isLoading = false
}) => {
  const { email: initialEmail, firstName: initialFirstName, lastName: initialLastName, companyCode, companyName: initialCompanyName } = emailData;
  
  // Debug logging
  console.log("🔍 EmailPreviewModal received data:", {
    initialEmail,
    initialFirstName,
    initialLastName,
    companyCode,
    initialCompanyName
  });
  
  // State for inline editing of email content
  const [emailContent, setEmailContent] = useState({
    welcomeMessage: `Welcome to ${initialCompanyName}!`,
    poweredBy: "powered by Joy HR",
    whatYoullDo: "You'll complete your basic personal information first. After that, our HR team will continue with the remaining sensitive data to complete your full onboarding process.",
    greeting: `Hello ${initialFirstName},`,
    welcomeText: "Welcome to the team! We're excited to have you on board. To get started with your onboarding process, please complete your basic information by clicking the button below.",
    buttonText: "Complete My Basic Information",
    alternativeText: "If the button doesn't work, copy and paste this link into your browser:",
    footerText: "If you have any questions, please contact your HR administrator.",
    signature: `The ${initialCompanyName} Team`
  });
  const [isEditing, setIsEditing] = useState(false);

    const handleReset = () => {
    setEmailContent({
      welcomeMessage: `Welcome to ${initialCompanyName}!`,
      poweredBy: "powered by Joy HR",
      whatYoullDo: "You'll complete your basic personal information first. After that, our HR team will continue with the remaining sensitive data to complete your full onboarding process.",
      greeting: `Hello ${initialFirstName},`,
      welcomeText: "Welcome to the team! We're excited to have you on board. To get started with your onboarding process, please complete your basic information by clicking the button below.",
      buttonText: "Complete My Basic Information",
      alternativeText: "If the button doesn't work, copy and paste this link into your browser:",
      footerText: "If you have any questions, please contact your HR administrator.",
      signature: `The ${initialCompanyName} Team`
    });
    setIsEditing(false);
  };

  // Generate the email preview HTML (same as the edge function)
  const generateEmailPreview = () => {
    const signupLink = `http://localhost:8080/register?company=${companyCode}`;
    const fullName = initialLastName ? `${initialFirstName} ${initialLastName}` : initialFirstName;
    
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0; font-size: 28px;">${emailContent.welcomeMessage}</h1>
            <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 16px;">${emailContent.poweredBy}</p>
          </div>
          
          <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb; margin-bottom: 25px;">
            <h2 style="color: #1e40af; margin: 0 0 15px 0; font-size: 20px;">🎯 What You'll Do Next</h2>
            <p style="color: #374151; margin: 0; line-height: 1.6;">
              ${emailContent.whatYoullDo}
            </p>
          </div>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            ${emailContent.greeting}<br><br>
            ${emailContent.welcomeText}
          </p>
          
          <div style="text-align: center; margin: 35px 0;">
            <a href="${signupLink}" style="background-color: #2563eb; color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; display: inline-block; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); transition: all 0.3s ease;">
                ${emailContent.buttonText}
            </a>
          </div>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 25px 0;">
            <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
              <strong>Alternative:</strong> ${emailContent.alternativeText}
            </p>
            <p style="word-break: break-all; color: #2563eb; font-size: 13px; margin: 10px 0 0 0; text-align: center; font-family: monospace;">
              ${signupLink}
            </p>
          </div>
          
          <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 25px;">
            <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
              <strong>Your email for login:</strong> ${initialEmail}<br>
              ${emailContent.footerText}
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 25px;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              Best regards,<br>
              <strong>${emailContent.signature}</strong>
            </p>
          </div>
        </div>
      </div>
    `;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Email Preview
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Email Details Summary - Auto-filled from invitation */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-medium text-gray-900 mb-4">Email Details</h3>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-500">To:</span>
                  <p className="text-gray-900">{initialEmail}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-500">Subject:</span>
                  <p className="text-gray-900">Welcome to {initialCompanyName}!</p>
                </div>
                <div>
                  <span className="font-medium text-gray-500">From:</span>
                  <p className="text-gray-900">HR Portal &lt;onboarding@joy-hr.com&gt;</p>
                </div>
                <div>
                  <span className="font-medium text-gray-500">Company:</span>
                  <p className="text-gray-900">{initialCompanyName}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-500">Employee Name:</span>
                  <p className="text-gray-900">{initialLastName ? `${initialFirstName} ${initialLastName}` : initialFirstName}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Email Content Editing */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium text-gray-900">Email Content</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? (
                    <>
                      <X className="w-4 h-4 mr-2" />
                      Done Editing
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit Content
                    </>
                  )}
                </Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Welcome Message</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.welcomeMessage}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, welcomeMessage: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.welcomeMessage}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Powered By Text</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.poweredBy}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, poweredBy: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.poweredBy}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">What You'll Do Next</Label>
                  {isEditing ? (
                    <textarea
                      value={emailContent.whatYoullDo}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, whatYoullDo: e.target.value }))}
                      className="mt-1 w-full p-2 border rounded-md text-sm"
                      rows={3}
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.whatYoullDo}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Greeting</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.greeting}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, greeting: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.greeting}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Welcome Text</Label>
                  {isEditing ? (
                    <textarea
                      value={emailContent.welcomeText}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, welcomeText: e.target.value }))}
                      className="mt-1 w-full p-2 border rounded-md text-sm"
                      rows={3}
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.welcomeText}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Button Text</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.buttonText}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, buttonText: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.buttonText}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Alternative Text</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.alternativeText}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, alternativeText: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.alternativeText}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Footer Text</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.footerText}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, footerText: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-900 mt-1">{emailContent.footerText}</p>
                  )}
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Signature</Label>
                  {isEditing ? (
                    <Input
                      value={emailContent.signature}
                      onChange={(e) => setEmailContent(prev => ({ ...prev, signature: e.target.value }))}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-gray-700 mt-1">{emailContent.signature}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Email Preview */}
          <Card>
            <CardContent className="pt-6">
              <div className="mb-4">
                <h3 className="font-medium text-gray-900 mb-2">Email Preview:</h3>
                <p className="text-sm text-gray-500">
                  This is exactly how the email will appear to the recipient
                </p>
              </div>
              
              <div 
                className="border rounded-lg p-4 bg-gray-50 overflow-auto"
                style={{ maxHeight: '400px' }}
                dangerouslySetInnerHTML={{ __html: generateEmailPreview() }}
              />
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              {isEditing && (
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Reset Changes
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} disabled={isLoading}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={onSend} disabled={isLoading}>
                <Send className="w-4 h-4 mr-2" />
                {isLoading ? 'Sending...' : 'Send Invitation'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
