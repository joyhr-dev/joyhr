
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2 } from "lucide-react";

export const InvalidLink = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="mb-4">
            <Building2 className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Registration Link</h2>
            <p className="text-gray-600 mb-6">
              This registration link is invalid or expired. Please contact your HR department for a new invitation link.
            </p>
          </div>
          <Button onClick={() => navigate('/auth')} className="w-full">
            Go to Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
