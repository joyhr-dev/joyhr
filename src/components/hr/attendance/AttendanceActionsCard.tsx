
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Fingerprint,
  Clock, 
  Coffee,
  LogOut,
  Loader2
} from "lucide-react";

interface AttendanceActionsCardProps {
  isCheckedIn: boolean;
  isOnBreak: boolean;
  isSubmitting: boolean;
  isAdmin: boolean;
  biometricEnabled?: boolean;
  breakTimeTracking?: boolean;
  geofencingEnabled?: boolean;
  isLocationAllowed: boolean;
  onClockIn: () => void;
  onClockOut: () => void;
  onBreakToggle: () => void;
  onAdminClockIn: () => void;
  onAdminClockOut: () => void;
  onAdminBreakToggle: () => void;
}

export const AttendanceActionsCard = ({
  isCheckedIn,
  isOnBreak,
  isSubmitting,
  isAdmin,
  biometricEnabled,
  breakTimeTracking,
  geofencingEnabled,
  isLocationAllowed,
  onClockIn,
  onClockOut,
  onBreakToggle,
  onAdminClockIn,
  onAdminClockOut,
  onAdminBreakToggle,
}: AttendanceActionsCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Fingerprint className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span>Attendance Actions</span>
        </CardTitle>
        <CardDescription>
          {biometricEnabled ? "Biometric authentication may be required" : "Clock in, clock out, or take a break"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {!isCheckedIn ? (
            isAdmin ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    disabled={isSubmitting || (geofencingEnabled && !isLocationAllowed)}
                    className="h-16 bg-green-600 hover:bg-green-700 col-span-1 md:col-span-3"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <div className="text-center">
                        <Clock className="w-6 h-6 mx-auto mb-1" />
                        <div>Clock In</div>
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={onClockIn}>For Myself</DropdownMenuItem>
                  <DropdownMenuItem onClick={onAdminClockIn}>For an Employee...</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={onClockIn}
                disabled={isSubmitting || (geofencingEnabled && !isLocationAllowed)}
                className="h-16 bg-green-600 hover:bg-green-700 col-span-1 md:col-span-3"
              >
                {isSubmitting ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <div className="text-center">
                    <Clock className="w-6 h-6 mx-auto mb-1" />
                    <div>Clock In</div>
                  </div>
                )}
              </Button>
            )
          ) : (
            <>
              {isAdmin ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant={isOnBreak ? "default" : "outline"}
                      className="h-16 w-full"
                      disabled={isSubmitting || !breakTimeTracking}
                    >
                      <div className="text-center">
                        <Coffee className="w-6 h-6 mx-auto mb-1" />
                        <div>{isOnBreak ? "End Break" : "Start Break"}</div>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={onBreakToggle}>For Myself</DropdownMenuItem>
                    <DropdownMenuItem onClick={onAdminBreakToggle}>For an Employee...</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  onClick={onBreakToggle}
                  variant={isOnBreak ? "default" : "outline"}
                  className="h-16"
                  disabled={isSubmitting || !breakTimeTracking}
                >
                  {isSubmitting && !isOnBreak ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <div className="text-center">
                      <Coffee className="w-6 h-6 mx-auto mb-1" />
                      <div>{isOnBreak ? "End Break" : "Start Break"}</div>
                    </div>
                  )}
                </Button>
              )}
              
              {isAdmin ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="destructive"
                      className="h-16 w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <div className="text-center">
                          <LogOut className="w-6 h-6 mx-auto mb-1" />
                          <div>Clock Out</div>
                        </div>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={onClockOut}>For Myself</DropdownMenuItem>
                    <DropdownMenuItem onClick={onAdminClockOut}>For an Employee...</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  onClick={onClockOut}
                  variant="destructive"
                  className="h-16"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <div className="text-center">
                      <LogOut className="w-6 h-6 mx-auto mb-1" />
                      <div>Clock Out</div>
                    </div>
                  )}
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
