
export interface CompanyUser {
  id: string;
  company_id: string;
  user_id: string;
  role: string;
  is_active: boolean;
  joined_at: string;
  created_by: string;
  profiles?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface PendingInvitation {
  id: string;
  full_name: string;
  email: string;
}
