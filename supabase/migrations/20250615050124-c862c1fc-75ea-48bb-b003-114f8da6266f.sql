
-- Create table for demo account requests
CREATE TABLE public.demo_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name TEXT NOT NULL,
  company_registration_number TEXT,
  contact_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_verified BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'converted', 'declined')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for OTP verification
CREATE TABLE public.phone_otp (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone_number TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  attempts INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for demo_requests (accessible to admins)
ALTER TABLE public.demo_requests ENABLE ROW LEVEL SECURITY;

-- Create policy for inserting demo requests (public access)
CREATE POLICY "Anyone can create demo requests" 
  ON public.demo_requests 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy for admins to view all demo requests
CREATE POLICY "Admins can view all demo requests" 
  ON public.demo_requests 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('hr_admin', 'company_admin')
    )
  );

-- Create policy for admins to update demo requests
CREATE POLICY "Admins can update demo requests" 
  ON public.demo_requests 
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role IN ('hr_admin', 'company_admin')
    )
  );

-- Add RLS policies for phone_otp (public access for verification)
ALTER TABLE public.phone_otp ENABLE ROW LEVEL SECURITY;

-- Create policy for inserting OTP records (public access)
CREATE POLICY "Anyone can create OTP records" 
  ON public.phone_otp 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy for verifying OTP (public access)
CREATE POLICY "Anyone can verify OTP" 
  ON public.phone_otp 
  FOR UPDATE 
  WITH CHECK (true);

-- Create policy for selecting OTP for verification (public access)
CREATE POLICY "Anyone can check OTP for verification" 
  ON public.phone_otp 
  FOR SELECT 
  USING (true);

-- Create function to clean up expired OTP records
CREATE OR REPLACE FUNCTION public.cleanup_expired_otp()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  DELETE FROM public.phone_otp 
  WHERE expires_at < now() - INTERVAL '1 hour';
$$;
