-- Create invitation_tokens table for secure invitation links
CREATE TABLE IF NOT EXISTS invitation_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  is_active BOOLEAN DEFAULT TRUE
);

-- Add RLS policies
ALTER TABLE invitation_tokens ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see invitation tokens they created
CREATE POLICY "Users can view their own invitation tokens" ON invitation_tokens
  FOR SELECT USING (auth.uid() = created_by);

-- Policy: Users can only create invitation tokens for their company
CREATE POLICY "Users can create invitation tokens for their company" ON invitation_tokens
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_users 
      WHERE user_id = auth.uid() 
      AND company_id = invitation_tokens.company_id
      AND is_active = true
    )
  );

-- Policy: Users can update invitation tokens they created
CREATE POLICY "Users can update their own invitation tokens" ON invitation_tokens
  FOR UPDATE USING (auth.uid() = created_by);

-- Create index for faster token lookups
CREATE INDEX IF NOT EXISTS idx_invitation_tokens_token ON invitation_tokens(token);
CREATE INDEX IF NOT EXISTS idx_invitation_tokens_email ON invitation_tokens(email);
CREATE INDEX IF NOT EXISTS idx_invitation_tokens_expires_at ON invitation_tokens(expires_at);

-- Function to clean up expired tokens
CREATE OR REPLACE FUNCTION cleanup_expired_invitation_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM invitation_tokens 
  WHERE expires_at < NOW() 
  AND used_at IS NULL;
END;
$$ LANGUAGE plpgsql;

-- Create a cron job to clean up expired tokens (optional - can be run manually)
-- SELECT cron.schedule('cleanup-expired-tokens', '0 2 * * *', 'SELECT cleanup_expired_invitation_tokens();');

