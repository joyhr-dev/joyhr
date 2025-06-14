
-- Create training records table
CREATE TABLE public.employee_training (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  training_name TEXT NOT NULL,
  provider TEXT,
  completion_date DATE,
  expiry_date DATE,
  certificate_number TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'in_progress', 'expired')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create work experience table
CREATE TABLE public.employee_work_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  company_name TEXT NOT NULL,
  position TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current_position BOOLEAN DEFAULT FALSE,
  responsibilities TEXT,
  achievements TEXT,
  reason_for_leaving TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create skills table
CREATE TABLE public.employee_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  skill_name TEXT NOT NULL,
  proficiency_level TEXT DEFAULT 'intermediate' CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  years_of_experience INTEGER,
  is_certified BOOLEAN DEFAULT FALSE,
  certification_details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create employee notes/additional information table
CREATE TABLE public.employee_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL, -- e.g., 'personal', 'medical', 'performance', 'disciplinary'
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_confidential BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create activity log table
CREATE TABLE public.employee_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  action_type TEXT NOT NULL, -- 'created', 'updated', 'deleted', 'training_added', etc.
  table_name TEXT NOT NULL, -- which table was affected
  field_name TEXT, -- which field was changed (if applicable)
  old_value TEXT, -- previous value (if applicable)
  new_value TEXT, -- new value (if applicable)
  description TEXT NOT NULL, -- human readable description
  performed_by UUID REFERENCES auth.users(id) NOT NULL,
  performed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add login credentials table for employees
CREATE TABLE public.employee_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL UNIQUE,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- links to Supabase auth if they have login
  username TEXT UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP WITH TIME ZONE,
  password_changed_at TIMESTAMP WITH TIME ZONE,
  requires_password_change BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all new tables
ALTER TABLE public.employee_training ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_work_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_credentials ENABLE ROW LEVEL SECURITY;

-- RLS policies for employee_training
CREATE POLICY "HR and Company admins can manage training records" ON public.employee_training
  FOR ALL USING (
    public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
  );

-- RLS policies for employee_work_experience
CREATE POLICY "HR and Company admins can manage work experience" ON public.employee_work_experience
  FOR ALL USING (
    public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
  );

-- RLS policies for employee_skills
CREATE POLICY "HR and Company admins can manage skills" ON public.employee_skills
  FOR ALL USING (
    public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
  );

-- RLS policies for employee_notes
CREATE POLICY "HR and Company admins can manage notes" ON public.employee_notes
  FOR ALL USING (
    public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
  );

-- RLS policies for employee_activity_log
CREATE POLICY "HR and Company admins can view activity logs" ON public.employee_activity_log
  FOR SELECT USING (
    public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
  );

CREATE POLICY "System can insert activity logs" ON public.employee_activity_log
  FOR INSERT WITH CHECK (true);

-- RLS policies for employee_credentials
CREATE POLICY "HR and Company admins can manage credentials" ON public.employee_credentials
  FOR ALL USING (
    public.get_user_role(auth.uid()) IN ('hr_admin', 'company_admin')
  );

-- Function to automatically log employee changes
CREATE OR REPLACE FUNCTION public.log_employee_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  action_description TEXT;
  current_user_id UUID;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Skip if no authenticated user (system operations)
  IF current_user_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  -- Determine action description based on operation
  IF TG_OP = 'INSERT' THEN
    action_description := 'Employee record created';
  ELSIF TG_OP = 'UPDATE' THEN
    action_description := 'Employee record updated';
  ELSIF TG_OP = 'DELETE' THEN
    action_description := 'Employee record deleted';
  END IF;

  -- Insert activity log
  INSERT INTO public.employee_activity_log (
    employee_id,
    action_type,
    table_name,
    description,
    performed_by
  ) VALUES (
    COALESCE(NEW.id, OLD.id),
    LOWER(TG_OP),
    TG_TABLE_NAME,
    action_description,
    current_user_id
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create triggers for activity logging
CREATE TRIGGER employee_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.employees
  FOR EACH ROW EXECUTE FUNCTION public.log_employee_activity();

CREATE TRIGGER employee_training_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.employee_training
  FOR EACH ROW EXECUTE FUNCTION public.log_employee_activity();

CREATE TRIGGER employee_work_experience_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.employee_work_experience
  FOR EACH ROW EXECUTE FUNCTION public.log_employee_activity();

CREATE TRIGGER employee_skills_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.employee_skills
  FOR EACH ROW EXECUTE FUNCTION public.log_employee_activity();

CREATE TRIGGER employee_notes_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.employee_notes
  FOR EACH ROW EXECUTE FUNCTION public.log_employee_activity();
