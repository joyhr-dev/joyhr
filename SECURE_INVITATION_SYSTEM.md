# Secure Invitation System

## Overview

The Joy HR system now implements a secure, token-based invitation system that replaces the previous generic invitation links. This system provides:

- **Security**: Each invitation has a unique, cryptographically secure token
- **Auto-fill**: Pre-filled name and email from the invitation
- **Expiration**: Tokens expire after 7 days
- **Single-use**: Tokens can only be used once
- **Audit trail**: Full tracking of who sent invitations and when

## How It Works

### 1. Invitation Creation

When an HR admin sends an invitation:

1. A unique UUID token is generated
2. Token is stored in the `invitation_tokens` table with:
   - Email and name of the invitee
   - Company ID and optional employee ID
   - Expiration date (7 days from creation)
   - Creator's user ID for audit purposes
3. A secure invitation link is generated: `/register?token=<unique-token>`
4. Email is sent with the unique link

### 2. Invitation Verification

When an employee clicks the invitation link:

1. The `verify-invitation-token` Edge Function validates the token
2. Checks if token is:
   - Valid and exists
   - Not expired
   - Not already used
   - Still active
3. Returns the invitation data (email, name, company info)
4. Auto-fills the registration form

### 3. Registration Completion

When registration is submitted:

1. The invitation token is marked as used
2. Token is deactivated to prevent reuse
3. Registration proceeds normally

## Database Schema

### invitation_tokens Table

```sql
CREATE TABLE invitation_tokens (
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
```

## Edge Functions

### 1. send-signup-email (Updated)

- Creates unique invitation tokens
- Stores token data in database
- Generates secure invitation links
- Sends personalized emails

### 2. verify-invitation-token (New)

- Validates invitation tokens
- Returns invitation data for auto-fill
- Handles expired/invalid tokens

### 3. mark-invitation-used (New)

- Marks tokens as used after successful registration
- Prevents token reuse
- Maintains audit trail

## Security Features

### Token Security
- **Cryptographic randomness**: Uses `crypto.randomUUID()` for token generation
- **Uniqueness**: Each token is globally unique
- **Expiration**: Automatic expiration after 7 days
- **Single-use**: Tokens become invalid after first use

### Access Control
- **RLS Policies**: Row-level security on invitation tokens
- **Creator-only access**: Users can only see/modify their own tokens
- **Company isolation**: Tokens are tied to specific companies

### Audit Trail
- **Full tracking**: Who created, when created, when used
- **Company association**: All tokens linked to specific companies
- **User association**: All tokens linked to specific creators

## Migration from Legacy System

The system maintains backward compatibility:

### Legacy Links Still Work
- `/register?company=ABC123` - For new employee invitations
- `/register?employee_id=uuid` - For existing employee updates

### New Secure Links
- `/register?token=uuid-token` - For secure token-based invitations

## Benefits

### For HR Admins
- **Better security**: No more generic, shareable links
- **Audit trail**: Know who sent what invitations
- **Control**: Can revoke invitations by deactivating tokens
- **Professional**: Personalized emails with company branding

### For Employees
- **Easier registration**: Pre-filled name and email
- **Faster process**: Less typing required
- **Clear instructions**: Better email templates
- **Secure**: Unique, time-limited access

### For System Security
- **No unauthorized access**: Each invitation is unique
- **Expiration handling**: Automatic cleanup of old tokens
- **Usage tracking**: Know which invitations were used
- **Company isolation**: Tokens can't cross company boundaries

## Implementation Notes

### Frontend Changes
- `EmployeeRegistration.tsx`: Handles token verification
- `RegistrationForm.tsx`: Accepts and uses tokens
- `Step1_BasicInfo.tsx`: Shows pre-filled fields as read-only

### Backend Changes
- New `invitation_tokens` table
- Updated `send-signup-email` function
- New `verify-invitation-token` function
- New `mark-invitation-used` function

### Email Templates
- Updated to include expiration information
- Better branding and instructions
- Clearer call-to-action buttons

## Future Enhancements

### Planned Features
- **Bulk invitations**: Send multiple invitations at once
- **Template customization**: Company-specific email templates
- **Advanced expiration**: Configurable expiration periods
- **Invitation analytics**: Track invitation success rates

### Potential Improvements
- **QR codes**: Generate QR codes for mobile invitations
- **SMS invitations**: Send invitations via text message
- **Invitation reminders**: Automatic follow-up emails
- **Invitation resend**: Easy way to resend expired invitations

## Troubleshooting

### Common Issues

1. **Token expired**: Employee needs new invitation
2. **Token already used**: Check if registration was completed
3. **Invalid token**: Verify token format and existence
4. **Company mismatch**: Ensure token belongs to correct company

### Debug Steps

1. Check `invitation_tokens` table for token status
2. Verify token expiration dates
3. Check Edge Function logs for errors
4. Validate company and user associations

## Security Best Practices

1. **Never share invitation links**: Each link is unique to the recipient
2. **Monitor token usage**: Regularly check for unusual patterns
3. **Clean up expired tokens**: Run cleanup function periodically
4. **Audit invitations**: Review who is sending invitations
5. **Company isolation**: Ensure tokens can't cross company boundaries

