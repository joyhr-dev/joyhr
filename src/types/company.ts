
export interface Company {
  id: string;
  name: string;
  code: string;
  description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  registration_number: string | null;
  tax_number: string | null;
  logo_url: string | null;
  settings: any;
  is_active: boolean | null;
  created_by: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface CompanyUser {
  id: string;
  company_id: string;
  user_id: string;
  role: string;
  is_active: boolean | null;
  joined_at: string | null;
  created_by: string | null;
}

export interface UserCompanyAccess {
  company_id: string;
  role: string;
  company?: Company;
}
