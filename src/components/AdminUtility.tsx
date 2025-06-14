
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Shield } from "lucide-react";

export const AdminUtility = () => {
  const [email, setEmail] = useState("desmondkeo@gmail.com");
  const [role, setRole] = useState("company_admin");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAssignRole = async () => {
    if (!email || !role) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('assign-admin-role', {
        body: {
          email: email,
          role: role
        }
      });

      if (error) {
        console.error('Error assigning role:', error);
        toast({
          title: "Error",
          description: "Failed to assign role",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Role Assigned",
        description: `Successfully assigned ${role} role to ${email}`,
      });

      console.log("Role assignment result:", data);
    } catch (error) {
      console.error('Error in handleAssignRole:', error);
      toast({
        title: "Error",
        description: "Failed to assign role",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Admin Role Assignment
        </CardTitle>
        <CardDescription>
          Assign administrator rights to existing users
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger>
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="employee">Employee</SelectItem>
              <SelectItem value="hr_admin">HR Admin</SelectItem>
              <SelectItem value="company_admin">Company Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={handleAssignRole} 
          disabled={loading}
          className="w-full"
        >
          {loading ? "Assigning..." : "Assign Role"}
        </Button>
      </CardContent>
    </Card>
  );
};
