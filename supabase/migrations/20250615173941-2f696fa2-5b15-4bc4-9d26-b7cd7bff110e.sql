
-- Create a table to track activity changes
CREATE TABLE public.attendance_activity_changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  attendance_record_id UUID NOT NULL,
  user_id UUID NOT NULL,
  company_id UUID NOT NULL,
  old_activity TEXT NOT NULL,
  new_activity TEXT NOT NULL,
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  changed_by UUID NOT NULL,
  notes TEXT
);

-- Add Row Level Security (RLS)
ALTER TABLE public.attendance_activity_changes ENABLE ROW LEVEL SECURITY;

-- Create policies for activity changes
CREATE POLICY "Users can view activity changes for their company" 
  ON public.attendance_activity_changes 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.company_users cu 
      WHERE cu.user_id = auth.uid() 
      AND cu.company_id = attendance_activity_changes.company_id
    )
  );

CREATE POLICY "Users can insert activity changes for their company" 
  ON public.attendance_activity_changes 
  FOR INSERT 
  WITH CHECK (
    auth.uid() = changed_by AND
    EXISTS (
      SELECT 1 FROM public.company_users cu 
      WHERE cu.user_id = auth.uid() 
      AND cu.company_id = attendance_activity_changes.company_id
    )
  );

-- Add foreign key relationships (optional for data integrity)
-- Note: We're not adding formal FK constraints to avoid issues with auth.users table
