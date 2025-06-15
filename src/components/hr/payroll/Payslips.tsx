
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface PayslipsProps {
  user: User;
}

export const Payslips = ({ user }: PayslipsProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Payslips</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-4">View and download your payslips, {user.name}.</p>
        <div className="border rounded-md">
          <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
            <div>
              <p className="font-medium">May 2025</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Issued on: 2025-05-31</p>
            </div>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">April 2025</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Issued on: 2025-04-30</p>
            </div>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
