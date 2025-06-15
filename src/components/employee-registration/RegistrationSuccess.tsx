
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

interface RegistrationSuccessProps {
  employeeId: string | null;
}

export const RegistrationSuccess = ({ employeeId }: RegistrationSuccessProps) => {
  const navigate = useNavigate();
  
  const isDirectInvite = !!employeeId;
  const title = isDirectInvite ? "Profile Complete!" : "Application Submitted!";
  const description = isDirectInvite
    ? "Your employee profile is now complete. You can now proceed to your dashboard."
    : "Your employee registration application has been submitted successfully. The HR team will review your application and notify you once it's approved.";
  const buttonText = isDirectInvite ? "Go to Dashboard" : "Return to Login";
  const buttonAction = () => navigate(isDirectInvite ? '/app' : '/auth');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="mb-4">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
            <p className="text-gray-600 mb-6">{description}</p>
          </div>
          <Button onClick={buttonAction} className="w-full">
            {buttonText}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
