
-- Create table for onboarding applications (pending employee records)
CREATE TABLE public.onboarding_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  ic_number TEXT,
  passport_number TEXT,
  date_of_birth DATE,
  gender TEXT,
  nationality TEXT DEFAULT 'Malaysian',
  marital_status TEXT,
  race TEXT,
  religion TEXT,
  employee_id TEXT,
  job_title TEXT NOT NULL,
  department TEXT NOT NULL,
  start_date DATE NOT NULL,
  employment_type TEXT DEFAULT 'Permanent',
  probation_period INTEGER DEFAULT 3,
  reporting_manager TEXT,
  work_location TEXT,
  epf_number TEXT,
  socso_number TEXT,
  eis_number TEXT,
  tax_number TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postcode TEXT,
  phone TEXT,
  email TEXT,
  emergency_contact_name TEXT,
  emergency_contact_relation TEXT,
  emergency_contact_phone TEXT,
  bank_name TEXT,
  account_number TEXT,
  basic_salary DECIMAL(10,2),
  allowances DECIMAL(10,2),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  application_data JSONB, -- Store complete form data
  submitted_by UUID REFERENCES auth.users(id),
  reviewed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for notifications
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('onboarding_pending', 'leave_request', 'timesheet_missing', 'document_required')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  reference_id UUID, -- Reference to related record (application_id, leave_id, etc.)
  reference_type TEXT, -- Type of reference (onboarding_application, leave_request, etc.)
  is_read BOOLEAN DEFAULT FALSE,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on both tables
ALTER TABLE public.onboarding_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for onboarding_applications
CREATE POLICY "Users can view applications in their company"
  ON public.onboarding_applications
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM public.company_users 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "HR/Admin can insert applications"
  ON public.onboarding_applications
  FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT cu.company_id FROM public.company_users cu
      JOIN public.user_roles ur ON ur.user_id = cu.user_id
      WHERE cu.user_id = auth.uid() 
      AND cu.is_active = true
      AND ur.role IN ('hr_admin', 'company_admin')
    )
  );

CREATE POLICY "HR/Admin can update applications"
  ON public.onboarding_applications
  FOR UPDATE
  USING (
    company_id IN (
      SELECT cu.company_id FROM public.company_users cu
      JOIN public.user_roles ur ON ur.user_id = cu.user_id
      WHERE cu.user_id = auth.uid() 
      AND cu.is_active = true
      AND ur.role IN ('hr_admin', 'company_admin')
    )
  );

-- RLS policies for notifications
CREATE POLICY "Users can view their own notifications"
  ON public.notifications
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "System can insert notifications"
  ON public.notifications
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications
  FOR UPDATE
  USING (user_id = auth.uid());

-- Create function to automatically create notifications for pending applications
CREATE OR REPLACE FUNCTION create_onboarding_notification()
RETURNS TRIGGER AS $$
DECLARE
  admin_user_id UUID;
BEGIN
  -- Find HR admins and company admins for this company
  FOR admin_user_id IN 
    SELECT DISTINCT cu.user_id
    FROM public.company_users cu
    JOIN public.user_roles ur ON ur.user_id = cu.user_id
    WHERE cu.company_id = NEW.company_id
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
      NEW.company_id,
      admin_user_id,
      'onboarding_pending',
      'New Employee Application Pending',
      'A new employee application for ' || NEW.full_name || ' requires review and approval.',
      NEW.id,
      'onboarding_application',
      'high'
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for onboarding notifications
CREATE TRIGGER create_onboarding_notification_trigger
  AFTER INSERT ON public.onboarding_applications
  FOR EACH ROW
  EXECUTE FUNCTION create_onboarding_notification();

-- Create indexes for better performance
CREATE INDEX idx_onboarding_applications_company_id ON public.onboarding_applications(company_id);
CREATE INDEX idx_onboarding_applications_status ON public.onboarding_applications(status);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_type ON public.notifications(type);
