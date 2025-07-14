import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface TaxCalculatorWidgetProps {
  user: User;
}

export const TaxCalculatorWidget = ({ user }: TaxCalculatorWidgetProps) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Calculator className="h-5 w-5 text-blue-600" />
          <CardTitle className="text-xl text-blue-900">MTD Tax Calculator</CardTitle>
        </div>
        <CardDescription>
          New LHDN 2025 compliant MTD calculation system with tax bracket support
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center py-8">
          <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Enhanced MTD Calculation</h3>
          <p className="text-muted-foreground mb-4">
            MTD calculations are now integrated into individual employee salary management. 
            Use the new salary tab in employee details for accurate tax calculations.
          </p>
          <Button variant="outline" className="mt-4">
            <ArrowRight className="h-4 w-4 mr-2" />
            Go to Employee Management
          </Button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">New Features:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• LHDN tax bracket-based calculations</li>
            <li>• Year-to-date salary and MTD tracking</li>
            <li>• Mid-year joiner support</li>
            <li>• Salary change handling</li>
            <li>• Individual employee tax management</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};