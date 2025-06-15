
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
}

interface TimesheetsProps {
  user: User;
}

export const Timesheets = ({ user }: TimesheetsProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Timesheets</CardTitle>
      </CardHeader>
      <CardContent>
        <p>This section will display your timesheets, {user.name}.</p>
        <div className="mt-4 p-4 border rounded-md bg-gray-50 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Timesheet data will be shown here.</p>
        </div>
      </CardContent>
    </Card>
  );
};
