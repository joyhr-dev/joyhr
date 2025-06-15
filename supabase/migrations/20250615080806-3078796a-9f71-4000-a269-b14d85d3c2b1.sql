
-- Create a table for employee self-registration applications
CREATE TABLE public.employee_registration_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  ic_number TEXT,
  passport_number TEXT,
  date_of_birth DATE,
  gender TEXT,
  nationality TEXT DEFAULT 'Malaysian',
  marital_status TEXT,
  race TEXT,
  religion TEXT,
  job_title TEXT,
  department TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postcode TEXT,
  emergency_contact_name TEXT,
  emergency_contact_relation TEXT,
  emergency_contact_phone TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  company_code TEXT NOT NULL, -- Employee enters company code to apply
  application_data JSONB, -- Store complete form data
  reviewed_by UUID REFERENCES auth.users(id),
  review_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for better performance
CREATE INDEX idx_employee_registration_company_code ON public.employee_registration_applications(company_code);
CREATE INDEX idx_employee_registration_status ON public.employee_registration_applications(status);
CREATE INDEX idx_employee_registration_email ON public.employee_registration_applications(email);

-- Enable RLS
ALTER TABLE public.employee_registration_applications ENABLE ROW LEVEL SECURITY;

-- Allow public read access for the registration form (before login)
CREATE POLICY "Allow public insert for registration"
  ON public.employee_registration_applications
  FOR INSERT
  WITH CHECK (true);

-- Company admins and HR admins can view applications for their company
CREATE POLICY "Admins can view applications for their company"
  ON public.employee_registration_applications
  FOR SELECT
  USING (
    company_code IN (
      SELECT c.code FROM public.companies c
      JOIN public.company_users cu ON cu.company_id = c.id
      JOIN public.user_roles ur ON ur.user_id = cu.user_id
      WHERE cu.user_id = auth.uid() 
      AND cu.is_active = true
      AND ur.role IN ('hr_admin', 'company_admin')
    )
  );

-- Company admins and HR admins can update applications for their company
CREATE POLICY "Admins can update applications for their company"
  ON public.employee_registration_applications
  FOR UPDATE
  USING (
    company_code IN (
      SELECT c.code FROM public.companies c
      JOIN public.company_users cu ON cu.company_id = c.id
      JOIN public.user_roles ur ON ur.user_id = cu.user_id
      WHERE cu.user_id = auth.uid() 
      AND cu.is_active = true
      AND ur.role IN ('hr_admin', 'company_admin')
    )
  );

-- Create function to notify admins of new employee registration applications
CREATE OR REPLACE FUNCTION create_employee_registration_notification()
RETURNS TRIGGER AS $$
DECLARE
  admin_user_id UUID;
  company_id_val UUID;
BEGIN
  -- Find the company ID from the company code
  SELECT id INTO company_id_val 
  FROM public.companies 
  WHERE code = NEW.company_code;
  
  IF company_id_val IS NULL THEN
    RETURN NEW; -- Invalid company code, skip notification
  END IF;
  
  -- Find HR admins and company admins for this company
  FOR admin_user_id IN 
    SELECT DISTINCT cu.user_id
    FROM public.company_users cu
    JOIN public.user_roles ur ON ur.user_id = cu.user_id
    WHERE cu.company_id = company_id_val
    AND cu.is_active = true
    AND ur.role IN ('hr_admin', 'company_admin')
  LOOP
    INSERT INTO public.notifications (
      company_id,
      user_id,
      type,
      title,
      message,
      reference_id,
      reference_type,
      priority
    ) VALUES (
      company_id_val,
      admin_user_id,
      'employee_registration_pending',
      'New Employee Registration Request',
      'A new employee registration request from ' || NEW.full_name || ' (' || NEW.email || ') is pending approval.',
      NEW.id,
      'employee_registration_application',
      'high'
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for employee registration notifications
CREATE TRIGGER create_employee_registration_notification_trigger
  AFTER INSERT ON public.employee_registration_applications
  FOR EACH ROW
  EXECUTE FUNCTION create_employee_registration_notification();
