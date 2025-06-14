
-- Allow authenticated users to insert their own profile
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Allow authenticated users to select all profiles (needed for user management)
CREATE POLICY "Authenticated users can view profiles" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users to update profiles (for user management)
CREATE POLICY "Authenticated users can update profiles" ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (true);
