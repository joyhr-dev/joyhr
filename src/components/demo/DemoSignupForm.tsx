
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Building2, Phone, Mail, User, FileText } from 'lucide-react';
import { OTPVerification } from './OTPVerification';

interface DemoSignupData {
  companyName: string;
  registrationNumber: string;
  contactName: string;
  phoneNumber: string;
  email: string;
}

export const DemoSignupForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPVerification, setShowOTPVerification] = useState(false);
  const [signupData, setSignupData] = useState<DemoSignupData>({
    companyName: '',
    registrationNumber: '',
    contactName: '',
    phoneNumber: '',
    email: ''
  });
  
  const { toast } = useToast();

  const validateForm = () => {
    if (!signupData.companyName.trim()) {
      toast({
        title: "Company Name Required",
        description: "Please enter your company name.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!signupData.contactName.trim()) {
      toast({
        title: "Contact Name Required",
        description: "Please enter your full name.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!signupData.phoneNumber.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your phone number.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!signupData.email.trim() || !signupData.email.includes('@')) {
      toast({
        title: "Valid Email Required",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Generate OTP and proceed to verification
      const { error } = await supabase.functions.invoke('send-otp', {
        body: { phoneNumber: signupData.phoneNumber }
      });

      if (error) {
        throw error;
      }

      setShowOTPVerification(true);
      toast({
        title: "OTP Sent",
        description: `Verification code sent to ${signupData.phoneNumber}`,
      });
    } catch (error) {
      console.error('Error sending OTP:', error);
      toast({
        title: "Error",
        description: "Failed to send verification code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerified = async () => {
    try {
      // Submit the demo request
      const { error } = await supabase
        .from('demo_requests')
        .insert({
          company_name: signupData.companyName,
          company_registration_number: signupData.registrationNumber || null,
          contact_name: signupData.contactName,
          phone_number: signupData.phoneNumber,
          email: signupData.email,
          phone_verified: true
        });

      if (error) {
        throw error;
      }

      toast({
        title: "Demo Request Submitted",
        description: "Thank you! We'll contact you soon to set up your demo.",
      });

      // Reset form
      setSignupData({
        companyName: '',
        registrationNumber: '',
        contactName: '',
        phoneNumber: '',
        email: ''
      });
      setShowOTPVerification(false);
    } catch (error) {
      console.error('Error submitting demo request:', error);
      toast({
        title: "Error",
        description: "Failed to submit demo request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: keyof DemoSignupData, value: string) => {
    setSignupData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (showOTPVerification) {
    return (
      <OTPVerification
        phoneNumber={signupData.phoneNumber}
        onVerified={handleOTPVerified}
        onBack={() => setShowOTPVerification(false)}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Building2 className="w-5 h-5 text-blue-600" />
          <span>Request Demo Account</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company-name">Company Name *</Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="company-name"
                type="text"
                placeholder="Your Company Ltd."
                className="pl-10"
                value={signupData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="registration-number">Company Registration Number</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="registration-number"
                type="text"
                placeholder="123456-A (Optional)"
                className="pl-10"
                value={signupData.registrationNumber}
                onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-name">Contact Person Name *</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="contact-name"
                type="text"
                placeholder="John Doe"
                className="pl-10"
                value={signupData.contactName}
                onChange={(e) => handleInputChange('contactName', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone-number">Phone Number *</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="phone-number"
                type="tel"
                placeholder="+60123456789"
                className="pl-10"
                value={signupData.phoneNumber}
                onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="email"
                type="email"
                placeholder="john@company.com"
                className="pl-10"
                value={signupData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending Verification...
              </>
            ) : (
              'Request Demo Account'
            )}
          </Button>

          <p className="text-xs text-gray-500 text-center">
            * Required fields. We'll send an OTP to verify your phone number.
          </p>
        </form>
      </CardContent>
    </Card>
  );
};
