-- Create default system admin user
-- This creates a system admin user for testing purposes

-- First, create the auth user
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@joyhr.com',
  crypt('admin123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"first_name": "System", "last_name": "Administrator"}',
  false,
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

-- Create a system company for the system admin
INSERT INTO public.companies (
  id,
  name,
  code,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000002',
  'System Administration',
  'SYSTEM',
  NOW(),
  NOW()
) ON CONFLICT (code) DO NOTHING;

-- Create the profile for the system admin
INSERT INTO public.profiles (
  id,
  email,
  first_name,
  last_name,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@joyhr.com',
  'System',
  'Administrator',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Assign system_admin role to the user
INSERT INTO public.user_roles (
  user_id,
  company_id,
  role,
  is_active,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'system_admin',
  true,
  NOW(),
  NOW()
) ON CONFLICT (user_id, company_id) DO UPDATE SET 
  role = 'system_admin',
  is_active = true,
  updated_at = NOW();
