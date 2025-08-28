# Employee Groups Feature

## Overview
The Employee Groups feature allows HR administrators to organize employees into groups with custom policies while maintaining the flexibility to follow company global policies. This system provides a powerful way to manage different employee categories with specific HR policies.

## Features

### 1. Group Management
- **Create Groups**: Organize employees by department, role, location, or custom criteria
- **Edit Groups**: Modify group settings, members, and policies
- **Delete Groups**: Remove groups with automatic cleanup of members and policies
- **Group Categories**: Department, Role-based, Location-based, Custom

### 2. Policy Inheritance System
Each group can configure policies in three ways:

#### **Follow Company Global Policy** (Default)
- Group automatically follows company-wide policy changes
- No additional configuration needed
- Ensures consistency across the organization

#### **Use Custom Policy**
- Group uses a specific policy template
- Independent of global policy changes
- Useful for specialized departments or roles

#### **Override Global Policy**
- Group modifies the global policy for specific values
- Example: Global allows 20 days leave, group gets 25 days
- Maintains base policy structure while allowing customization

### 3. Supported Policy Types
- **Leave Policy**: Annual leave, sick leave, time-off policies
- **Attendance Policy**: Working hours, late policies, attendance tracking
- **Working Hours**: Daily and weekly working hour requirements
- **Payroll Policy**: Salary structure, allowances, deductions

### 4. Member Management
- **Add/Remove Members**: Individual or bulk employee management
- **Search & Filter**: Find employees by name, email, or department
- **Member Roles**: Regular member, group leader, admin (future enhancement)
- **Real-time Updates**: Immediate reflection of membership changes

## Database Structure

### Tables Created
1. **`employee_groups`**: Main group information
2. **`employee_group_members`**: Group membership relationships
3. **`employee_group_policies`**: Policy configuration with inheritance

### Key Fields
- **Policy Inheritance**: `global`, `custom`, `override`
- **Custom Policy ID**: Reference to specific policy templates
- **Override Values**: JSONB field for specific policy modifications

## Usage Guide

### Accessing Groups
1. Navigate to **People Management** in the sidebar
2. Click on **Groups** sub-tab
3. View existing groups or create new ones

### Creating a New Group
1. Click **"Create New Group"** button
2. Fill in **Basic Information**:
   - Group Name (required)
   - Description
   - Category
3. **Add Members**:
   - Search for employees
   - Select/deselect using checkboxes
4. **Configure Policies**:
   - Choose inheritance method for each policy type
   - Configure custom policies or overrides if needed
5. **Set Group Settings**:
   - Auto-assignment rules
   - Notification preferences
6. Click **"Create Group"**

### Editing an Existing Group
1. Click the **Actions** menu (⋮) on any group
2. Select **"Edit Group"**
3. Modify any section as needed
4. Click **"Update Group"**

### Deleting a Group
1. Click the **Actions** menu (⋮) on any group
2. Select **"Delete Group"**
3. Confirm deletion in the dialog
4. **Note**: All members will revert to global policies

## Policy Inheritance Examples

### Example 1: Engineering Team
- **Leave Policy**: Override Global (25 days instead of 20)
- **Attendance Policy**: Follow Global
- **Working Hours**: Custom Policy (Flexible hours)
- **Payroll Policy**: Follow Global

### Example 2: Sales Team
- **Leave Policy**: Follow Global
- **Attendance Policy**: Custom Policy (Field work allowances)
- **Working Hours**: Override Global (Extended hours during peak season)
- **Payroll Policy**: Custom Policy (Commission structure)

### Example 3: HR Team
- **All Policies**: Follow Global (Standard company policies)

## Security & Permissions

### Row Level Security (RLS)
- Users can only see groups in their company
- Only HR Admins and Company Admins can create/edit/delete groups
- Automatic data isolation between companies

### Access Control
- **View**: All authenticated users in the company
- **Create/Edit/Delete**: HR Admins and Company Admins only
- **Member Management**: HR Admins and Company Admins only

## Integration Points

### Current Integrations
- **Employee Directory**: Shows group membership
- **People Management**: Centralized group administration

### Future Integrations
- **Leave Management**: Apply group-specific leave policies
- **Attendance System**: Use group-specific attendance rules
- **Payroll Processing**: Apply group-specific salary structures
- **Reports & Analytics**: Group-based filtering and analysis

## Best Practices

### 1. Group Naming
- Use clear, descriptive names
- Include department or role in the name
- Avoid overly specific names that may become outdated

### 2. Policy Configuration
- Start with global policies for most groups
- Use custom policies only when necessary
- Document policy overrides clearly

### 3. Member Management
- Regularly review group memberships
- Remove employees who no longer belong
- Consider automatic assignment rules for large organizations

### 4. Policy Updates
- Test policy changes on small groups first
- Communicate policy changes to affected employees
- Monitor policy effectiveness and adjust as needed

## Troubleshooting

### Common Issues

#### Group Not Saving
- Check if you have admin permissions
- Ensure all required fields are filled
- Verify company association

#### Members Not Appearing
- Check if employees exist in the system
- Verify employee status (active/inactive)
- Check company association

#### Policy Inheritance Not Working
- Verify policy configuration is saved
- Check if global policies exist
- Ensure proper policy type mapping

### Error Messages
- **"Company not found"**: User not associated with any company
- **"Permission denied"**: Insufficient admin privileges
- **"Group not found"**: Group may have been deleted or moved

## Technical Notes

### Performance Considerations
- Groups are cached for better performance
- Member counts are calculated on-demand
- Policy inheritance is evaluated at runtime

### Scalability
- Supports unlimited groups per company
- Efficient member management for large groups
- Optimized database queries with proper indexing

### Data Consistency
- Automatic cleanup on group deletion
- Referential integrity with foreign keys
- Transaction-based operations for data safety

## Future Enhancements

### Planned Features
1. **Bulk Operations**: Import/export groups via CSV
2. **Policy Templates**: Save and reuse custom policies
3. **Advanced Rules**: Conditional policy assignment
4. **Audit Trail**: Track policy changes and member movements
5. **API Integration**: RESTful API for external systems
6. **Mobile Support**: Group management on mobile devices

### Customization Options
1. **Custom Fields**: Add company-specific group attributes
2. **Workflow Integration**: Connect with approval processes
3. **Notification System**: Automated alerts for policy changes
4. **Reporting Dashboard**: Advanced analytics and insights

## Support

For technical support or feature requests:
1. Check the troubleshooting section above
2. Review database logs for errors
3. Contact the development team
4. Submit feature requests through the appropriate channels

---

**Version**: 1.0.0  
**Last Updated**: January 2025  
**Compatibility**: Joy HR Hybrid Hub v2.0+
