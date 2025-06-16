
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Company } from '@/types/company';

interface Employee {
  id: string;
  name: string;
}

interface User {
  id: string;
}

export const useAdminEmployees = (isAdmin: boolean, currentCompany: Company | null, user: User | null) => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    if (isAdmin && currentCompany && user) {
      const fetchEmployees = async () => {
        const { data: companyUsersData, error: companyUsersError } = await supabase
          .from('company_users')
          .select('user_id')
          .eq('company_id', currentCompany.id);

        if (companyUsersError) {
          toast({ title: "Error", description: "Could not fetch company users.", variant: "destructive" });
          return;
        }
        
        const userIds = companyUsersData.map(cu => cu.user_id).filter(id => id !== user.id); // Exclude self

        if (userIds.length === 0) return;

        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, email')
          .in('id', userIds);
        
        if (profilesError) {
          toast({ title: "Error", description: "Could not fetch employee profiles.", variant: "destructive" });
        } else if (profilesData) {
          const employeeList = profilesData.map(p => ({
            id: p.id,
            name: `${p.first_name || ''} ${p.last_name || ''}`.trim() || p.email || p.id,
          }));
          setEmployees(employeeList);
        }
      };
      fetchEmployees();
    }
  }, [isAdmin, currentCompany, user?.id, toast]);

  return { employees };
};
