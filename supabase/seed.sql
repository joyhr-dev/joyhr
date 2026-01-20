-- Comprehensive seed data for full production testing
-- Note: User-dependent data will be created when actual users log in

-- Insert sample employees (using the same UUIDs as user_id for simplicity)
INSERT INTO public.employees (id, employee_id, full_name, email, job_title, start_date, employment_type, company_id) 
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'EMP001', 'John Doe', 'john.doe@sample.com', 'Software Engineer', '2023-01-15', 'full-time', '550e8400-e29b-41d4-a716-446655440000'),
  ('22222222-2222-2222-2222-222222222222', 'EMP002', 'Jane Smith', 'jane.smith@sample.com', 'HR Manager', '2023-03-20', 'full-time', '550e8400-e29b-41d4-a716-446655440000'),
  ('33333333-3333-3333-3333-333333333333', 'EMP003', 'Mike Johnson', 'mike.johnson@sample.com', 'Product Manager', '2023-06-10', 'full-time', '550e8400-e29b-41d4-a716-446655440000'),
  ('44444444-4444-4444-4444-444444444444', 'EMP004', 'Sarah Wilson', 'sarah.wilson@sample.com', 'Accountant', '2023-02-01', 'full-time', '550e8400-e29b-41d4-a716-446655440000'),
  ('55555555-5555-5555-5555-555555555555', 'EMP005', 'David Brown', 'david.brown@sample.com', 'Marketing Specialist', '2023-04-15', 'full-time', '550e8400-e29b-41d4-a716-446655440000')
ON CONFLICT (employee_id) DO NOTHING;

-- Insert sample approval workflow
INSERT INTO public.approval_workflows (id, company_id, name, description) VALUES
  ('66666666-6666-6666-6666-666666666666', '550e8400-e29b-41d4-a716-446655440000', 'Attendance Approval', 'Standard workflow for attendance approval requests')
ON CONFLICT (id) DO NOTHING;

-- Insert sample approval workflow steps
INSERT INTO public.approval_workflow_steps (workflow_id, step_order, role_required, step_name) VALUES
  ('66666666-6666-6666-6666-666666666666', 1, 'manager', 'Manager Review'),
  ('66666666-6666-6666-6666-666666666666', 2, 'hr_admin', 'HR Final Approval')
ON CONFLICT DO NOTHING;

-- Insert sample employee allowances
INSERT INTO public.employee_allowances (employee_id, allowance_type_id, amount, effective_from) VALUES
  ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 300.00, '2024-01-01'),
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 25.00, '2024-01-01'),
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 400.00, '2024-01-01'),
  ('22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 30.00, '2024-01-01')
ON CONFLICT DO NOTHING;

-- Note: User-dependent data (company_users, attendance_records, payroll data) will be created 
-- when actual users log in and authenticate. This includes:
-- - company_users (requires auth.users)
-- - attendance_records (requires auth.users)
-- - payroll_runs (requires auth.users)
-- - payroll_entries (requires payroll_runs)
-- - employee_ytd_tracking (requires payroll data)
-- - leave_requests (requires auth.users)

