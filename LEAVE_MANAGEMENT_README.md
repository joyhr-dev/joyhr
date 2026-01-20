# Leave Management System for Malaysian Employees

## Overview

This leave management system has been completely redesigned to provide comprehensive leave management functionality specifically tailored for Malaysian companies, ensuring compliance with the Employment Act 1955.

## Features

### ✅ **Fully Functional Configuration Buttons**
- **Leave Types**: Create, edit, delete, and configure leave types
- **Leave Policies**: Comprehensive policy management with Malaysian compliance
- **Approval Workflows**: Configurable multi-step approval processes
- **Malaysian Compliance**: Built-in compliance checking and recommendations

### 🌏 **Malaysian-Specific Features**
- **Statutory Leave Types**: Pre-configured according to Malaysian law
- **Compliance Validation**: Automatic checking against legal requirements
- **Default Policies**: Malaysian-compliant default configurations
- **Legal Requirements**: Built-in knowledge of Employment Act 1955

### 🔧 **Technical Improvements**
- **Database Schema**: Proper tables with relationships and constraints
- **State Management**: React hooks for efficient state handling
- **Service Layer**: Clean separation of business logic
- **Type Safety**: Full TypeScript support with comprehensive interfaces

## Database Schema

### New Tables Created

#### `leave_types`
- Comprehensive leave type configuration
- Malaysian statutory compliance flags
- Approval workflow settings
- Visual customization (colors, categories)

#### `leave_policies`
- Company-wide leave policies
- Malaysian legal minimums
- Blackout dates and restrictions
- Approval thresholds

#### `leave_balances`
- Individual employee leave balances
- Year-over-year tracking
- Carry-over functionality

#### `approval_workflows` & `approval_steps`
- Multi-step approval processes
- Role-based and user-based approvers
- Auto-approval conditions

### Updated Tables

#### `leave_requests` (existing)
- Enhanced with new fields
- Company-specific filtering
- Better status tracking

## Malaysian Compliance

### Legal Requirements Met

| Leave Type | Minimum Required | Default Provided | Compliance |
|------------|------------------|------------------|------------|
| Annual Leave | 8 days | 21 days | ✅ Exceeds |
| Sick Leave | 14 days | 14 days | ✅ Meets |
| Maternity Leave | 60 days | 90 days | ✅ Exceeds |
| Public Holidays | 11 days | 11 days | ✅ Meets |

### Compliance Features

- **Automatic Validation**: Check compliance with one click
- **Issue Detection**: Identify non-compliant policies
- **Recommendations**: Get actionable improvement suggestions
- **Default Templates**: Pre-configured Malaysian-compliant settings

## Usage Guide

### For HR Administrators

#### 1. Initialize the System
```typescript
// The system will automatically detect if it needs initialization
// Click "Initialize Malaysian Leave System" to set up defaults
```

#### 2. Configure Leave Types
- **Edit Existing Types**: Click the edit button on any leave type
- **Add New Types**: Use the "Add New Leave Type" button
- **Delete Types**: Available in edit mode for non-statutory types

#### 3. Set Leave Policies
- **Edit Mode**: Click "Edit" to modify policies
- **Save Changes**: All changes are validated before saving
- **Reset to Defaults**: Restore Malaysian-compliant settings

#### 4. Configure Approval Workflows
- **Add Steps**: Create multi-step approval processes
- **Set Approvers**: Choose managers, HR, or specific users
- **Auto-approval**: Configure conditions for automatic approval

### For Employees

#### 1. View Leave Balance
- Dashboard shows current leave balances
- Year-over-year tracking
- Carry-over information

#### 2. Submit Leave Requests
- Select leave type and dates
- Provide reason and attachments
- Automatic workflow routing

## API Endpoints

### Leave Types
```typescript
GET    /leave_types?company_id={id}
POST   /leave_types
PUT    /leave_types/{id}
DELETE /leave_types/{id}
```

### Leave Policies
```typescript
GET    /leave_policies?company_id={id}
POST   /leave_policies
PUT    /leave_policies/{id}
```

### Leave Requests
```typescript
GET    /leave_requests?company_id={id}&status={status}
POST   /leave_requests
PUT    /leave_requests/{id}
```

### Leave Balances
```typescript
GET    /leave_balances?user_id={id}&company_id={id}&year={year}
PUT    /leave_balances
```

## Configuration Options

### Leave Type Settings

- **Basic Info**: Name, description, category, color
- **Allocation**: Default days, carry-over settings
- **Approval**: Required/optional, auto-approval thresholds
- **Restrictions**: Notice periods, consecutive day limits
- **Malaysian**: Statutory compliance flags

### Policy Settings

- **Leave Days**: Annual, sick, maternity, etc.
- **Workflow**: Manager/HR approval requirements
- **Restrictions**: Blackout dates, consecutive limits
- **Auto-approval**: Thresholds and conditions

### Approval Workflow

- **Multi-step**: Unlimited approval steps
- **Approver Types**: Manager, HR, specific user, role-based
- **Conditions**: Required vs. optional steps
- **Auto-approval**: Conditional automatic approval

## Migration Guide

### 1. Run Database Migration
```sql
-- Execute the migration file:
-- supabase/migrations/20250101000000-create-leave-tables.sql
```

### 2. Update Existing Code
- Replace old leave management components
- Update imports to use new types and services
- Remove hardcoded leave configurations

### 3. Test Configuration
- Initialize Malaysian leave system
- Verify compliance
- Test all configuration buttons

## Troubleshooting

### Common Issues

#### "Leave system not initialized"
- Click "Initialize Malaysian Leave System"
- Check database connection
- Verify company ID exists

#### "Configuration buttons not working"
- Ensure user has admin/HR role
- Check browser console for errors
- Verify all dependencies are imported

#### "Compliance check fails"
- Review current policy settings
- Check minimum requirements
- Use "Reset to Malaysian Defaults"

### Debug Information

Enable console logging to see:
- API request/response details
- Compliance validation results
- Error messages and stack traces

## Future Enhancements

### Planned Features

- **Leave Calendar**: Visual calendar interface
- **Reporting**: Advanced analytics and reports
- **Integration**: Connect with payroll and attendance
- **Mobile App**: Native mobile application
- **Notifications**: Email and SMS alerts

### Customization Options

- **Multi-language**: Bahasa Malaysia support
- **Themes**: Customizable UI themes
- **Workflows**: Advanced approval logic
- **API**: External system integration

## Support

### Documentation
- This README file
- TypeScript interfaces in `/src/types/leave.ts`
- Service layer in `/src/services/leave-service.ts`
- React hooks in `/src/hooks/useLeaveManagement.ts`

### Components
- `/src/components/hr/leave/` - All leave-related components
- `/src/components/hr/leave/LeaveConfiguration.tsx` - Main configuration
- `/src/components/hr/leave/MalaysianComplianceCard.tsx` - Compliance checking

### Database
- Migration files in `/supabase/migrations/`
- Schema definitions and RLS policies
- Default data insertion scripts

## Compliance Notes

### Malaysian Employment Act 1955

This system ensures compliance with:
- **Section 60E**: Annual leave requirements
- **Section 60F**: Sick leave provisions
- **Section 44**: Maternity leave entitlements
- **Section 60D**: Public holiday provisions

### Regular Updates

- Monitor legal changes
- Update default configurations
- Review compliance regularly
- Maintain audit trails

---

**Note**: This system is designed specifically for Malaysian companies and employees. For international deployments, additional localization and compliance features may be required.

