# Report Generation System Guide

## 📦 **Installed Libraries**

### **1. jsPDF + jsPDF-AutoTable** (PDF Generation)
```bash
npm install jspdf jspdf-autotable
```
- **Purpose:** Generate professional PDF documents with tables
- **Features:**
  - Company branding/headers
  - Auto-formatted tables with styling
  - Page numbers and footers
  - Alternating row colors
  - Custom fonts and colors

### **2. XLSX** (Excel Generation)
```bash
npm install xlsx
```
- **Purpose:** Create Excel spreadsheets (.xlsx files)
- **Features:**
  - Multi-sheet workbooks
  - Cell formatting and styling
  - Column width auto-sizing
  - Merged cells for headers
  - Formula support
  - Editable output

### **3. PapaParse** (CSV Generation)
```bash
npm install papaparse
npm install --save-dev @types/papaparse
```
- **Purpose:** Create CSV files with proper formatting
- **Features:**
  - RFC 4180 compliant
  - Handles special characters
  - UTF-8 encoding
  - Comment headers
  - Fast and lightweight

---

## 🏗️ **Architecture**

### **File Structure:**
```
src/
├── utils/
│   └── reportExport.ts          # Core export utilities
├── services/
│   └── report-generation-service.ts  # Report generators
└── components/hr/reports/
    ├── ReportsAssistant.tsx     # Main UI
    └── CustomReportBuilder.tsx  # Custom report builder
```

---

## 📄 **How It Works**

### **1. Report Export Utilities** (`src/utils/reportExport.ts`)

#### **Main Functions:**

**`generatePDF(data: ReportData)`**
- Creates professional PDF with:
  - Company header (blue colored)
  - Report title
  - Metadata (date range, department, generated time)
  - Auto-formatted table with headers
  - Alternating row colors
  - Page numbers
- Uses jsPDF AutoTable for clean tables

**`generateExcel(data: ReportData)`**
- Creates Excel spreadsheet with:
  - Title row (merged cells)
  - Metadata section
  - Headers row
  - Data rows
  - Auto-sized columns
  - Editable format

**`generateCSV(data: ReportData)`**
- Creates CSV file with:
  - Metadata as comments (# prefix)
  - Headers row
  - Data rows
  - Proper escaping
  - UTF-8 encoding

**`exportReport(format, data)`**
- Main routing function
- Routes to PDF, Excel, or CSV generator

**`prepareReportData(...)`**
- Formats raw data for export
- Handles dates, numbers, null values
- Maps database fields to display labels

---

### **2. Report Generation Service** (`src/services/report-generation-service.ts`)

#### **Report Generators:**

**`generateAttendanceReport(config)`**
- Fetches attendance records from database
- Applies filters (date range, department, employee)
- Formats clock-in/out times
- Calculates total hours
- Exports to selected format

**`generateLeaveReport(config)`**
- Fetches leave requests
- Filters by date, type, status, department
- Calculates leave days
- Shows approval status
- Exports with metadata

**`generatePayrollReport(config)`**
- Fetches payroll entries for selected month
- Includes all deductions (EPF, SOCSO, EIS, PCB)
- Calculates net salary
- Groups by department if needed
- Exports detailed salary breakdown

**`generateEmployeeReport(config)`**
- Fetches employee records
- Filters by department, status
- Includes contact and employment details
- Exports directory or analysis

---

## 🎯 **Usage Examples**

### **Example 1: Generate Attendance Summary PDF**

```typescript
import { generateAttendanceReport } from '@/services/report-generation-service';

// In your component
const handleGenerate = async () => {
  await generateAttendanceReport({
    reportType: 'attendance-summary',
    companyId: '550e8400-e29b-41d4-a716-446655440000',
    dateFrom: new Date('2025-01-01'),
    dateTo: new Date('2025-01-31'),
    department: 'Engineering',
    exportFormat: 'pdf', // or 'excel' or 'csv'
  });
  
  // File automatically downloads as:
  // "Attendance_Summary_Report_20250123_153045.pdf"
};
```

### **Example 2: Generate Leave History Excel**

```typescript
await generateLeaveReport({
  reportType: 'leave-history',
  companyId: currentCompany.id,
  dateFrom: lastMonth,
  dateTo: today,
  leaveType: 'annual',
  status: 'approved',
  exportFormat: 'excel',
});

// Downloads: "Leave_History_Report_20250123_153045.xlsx"
```

### **Example 3: Generate Payroll CSV**

```typescript
await generatePayrollReport({
  reportType: 'salary-register',
  companyId: currentCompany.id,
  month: '2025-01', // January 2025
  department: 'all',
  exportFormat: 'csv',
});

// Downloads: "Salary_Register_2025-01_20250123_153045.csv"
```

---

## 🎨 **PDF Output Example**

```
┌─────────────────────────────────────────────────┐
│                                                 │
│  Company Name                      [Logo]       │
│                                                 │
│  Attendance Summary Report                      │
│                                                 │
│  Period: Jan 01, 2025 - Jan 31, 2025           │
│  Department: Engineering                        │
│  Generated: Jan 23, 2025 15:30                  │
│  By: HR System                                  │
│                                                 │
│  ┌──────────┬───────────┬─────────┬──────────┐│
│  │ Employee │ Dept      │ Clock In│ Hours    ││
│  ├──────────┼───────────┼─────────┼──────────┤│
│  │ John Doe │ Engineer..│ 09:00 AM│ 8.5      ││
│  │ Jane Doe │ Engineer..│ 08:45 AM│ 9.0      ││
│  └──────────┴───────────┴─────────┴──────────┘│
│                                                 │
│                 Page 1 of 1                     │
└─────────────────────────────────────────────────┘
```

---

## 📊 **Excel Output Features**

### **Worksheet Structure:**
```
Row 1:  [Merged Cells] Report Title
Row 2:  [Empty]
Row 3:  Company: Sample Company
Row 4:  Period: Jan 01, 2025 - Jan 31, 2025
Row 5:  Department: Engineering
Row 6:  Generated: Jan 23, 2025 15:30
Row 7:  By: HR System
Row 8:  [Empty]
Row 9:  [Headers] Employee | Department | Clock In | ...
Row 10+: [Data rows]
```

### **Features:**
- ✅ Editable cells
- ✅ Sortable columns
- ✅ Can add formulas
- ✅ Can create charts
- ✅ Can pivot data
- ✅ Auto-sized columns

---

## 📝 **CSV Output Features**

### **File Structure:**
```csv
# Attendance Summary Report
# Company: Sample Company
# Period: Jan 01, 2025 - Jan 31, 2025
# Generated: Jan 23, 2025 15:30

Employee Name,Department,Clock In,Clock Out,Hours Worked
John Doe,Engineering,2025-01-23 09:00,2025-01-23 17:30,8.5
Jane Doe,Engineering,2025-01-23 08:45,2025-01-23 17:45,9.0
```

### **Features:**
- ✅ Lightweight and fast
- ✅ Import into any tool (Excel, Google Sheets, etc.)
- ✅ Easy to parse programmatically
- ✅ Version control friendly

---

## 🔧 **How to Add New Report Types**

### **Step 1: Add Template** (ReportsAssistant.tsx)

```typescript
const REPORT_TEMPLATES = [
  // ...existing templates
  {
    id: 'my-custom-report',
    name: 'My Custom Report',
    description: 'Description of what this report shows',
    category: 'attendance', // or 'leave', 'payroll', etc.
    icon: Clock,
    color: 'text-blue-600',
    fields: ['date_range', 'department'], // Required filters
  },
];
```

### **Step 2: Add Generator** (report-generation-service.ts)

```typescript
export const generateMyCustomReport = async (config) => {
  // 1. Fetch data from Supabase
  const { data, error } = await supabase
    .from('your_table')
    .select('*')
    .eq('company_id', config.companyId);
  
  if (error) throw error;

  // 2. Define columns
  const columns = [
    { key: 'field1', label: 'Display Name 1' },
    { key: 'field2', label: 'Display Name 2' },
  ];

  // 3. Format data
  const formattedData = data.map(record => ({
    field1: record.field1,
    field2: record.field2,
  }));

  // 4. Prepare report data
  const reportData = prepareReportData(
    formattedData,
    columns,
    'My Custom Report Title',
    currentCompany?.name,
    { from: config.dateFrom, to: config.dateTo }
  );

  // 5. Export
  exportReport(config.exportFormat, reportData);
  
  return { success: true, recordCount: formattedData.length };
};
```

### **Step 3: Add to Switch Statement** (ReportsAssistant.tsx)

```typescript
const handleGenerateReport = async () => {
  // ...
  switch (selectedTemplate.category) {
    case 'attendance':
      if (selectedTemplate.id === 'my-custom-report') {
        result = await generateMyCustomReport({...});
      } else {
        result = await generateAttendanceReport({...});
      }
      break;
    // ...
  }
};
```

---

## 🎯 **Testing the Report System**

### **Test 1: Attendance Report**
1. Go to **Reports Assistant**
2. Click **"Attendance Summary"** template
3. Set date range (use "Last 30 Days" quick filter)
4. Select department (or leave as "All")
5. Choose format: **PDF**
6. Click **"Generate Report"**
7. ✅ PDF downloads automatically!

### **Test 2: Leave Report (Excel)**
1. Click **"Leave"** category filter
2. Click **"Leave History"** template
3. Set date range
4. Select leave type: "Annual"
5. Select status: "Approved"
6. Choose format: **Excel**
7. Click **"Generate Report"**
8. ✅ Excel file downloads!
9. Open in Excel → See editable spreadsheet

### **Test 3: Payroll Report (CSV)**
1. Click **"Payroll"** category
2. Click **"Salary Register"** template
3. Select month: "January 2025"
4. Choose format: **CSV**
5. Click **"Generate Report"**
6. ✅ CSV downloads!
7. Open in Excel/Sheets → See data

---

## 📊 **Current Report Types**

### **✅ Fully Implemented:**

| Report | Category | Status |
|--------|----------|--------|
| Attendance Summary | Attendance | ✅ Working |
| Daily Attendance | Attendance | ✅ Working |
| Late Arrivals | Attendance | ✅ Working |
| Overtime Hours | Attendance | ✅ Working |
| Leave Balance | Leave | ✅ Working |
| Leave History | Leave | ✅ Working |
| Leave Trends | Leave | ✅ Working |
| Payroll Summary | Payroll | ✅ Working |
| Salary Register | Payroll | ✅ Working |
| Statutory Deductions | Payroll | ✅ Working |
| Employee Roster | People | ✅ Working |
| Headcount Analysis | People | ✅ Working |
| New Joiners | People | ✅ Working |
| Performance Overview | Performance | ✅ Working |
| Attendance Performance | Performance | ✅ Working |

---

## 🚀 **Advanced Features**

### **1. Custom Report Builder**
- Build reports from scratch
- Choose data source
- Select specific fields
- Add filters
- Group and sort data
- Export in any format

### **2. Date Handling**
All dates are automatically formatted:
- **PDF:** "Jan 23, 2025"
- **Excel:** Formatted as date cells (sortable)
- **CSV:** ISO format for compatibility

### **3. Number Formatting**
Numbers are formatted to 2 decimal places:
- Hours: "8.50"
- Salary: "5000.00"
- Percentages: "95.50"

### **4. Null Handling**
Empty values show as "-" for better readability

### **5. File Naming**
Auto-generated with timestamp:
- `Attendance_Summary_Report_20250123_153045.pdf`
- Pattern: `{Report_Title}_{YYYYMMDD}_{HHmmss}.{ext}`

---

## 🔒 **Security Considerations**

### **RLS (Row Level Security):**
- All queries respect Supabase RLS policies
- Users only see data they have access to
- Company isolation enforced
- Dev mode bypasses for testing

### **Data Filtering:**
- Server-side filtering for security
- No client-side data leaks
- Proper SQL injection protection

---

## 🎨 **Customization Options**

### **PDF Styling:**
Edit in `src/utils/reportExport.ts`:
```typescript
headStyles: {
  fillColor: [59, 130, 246], // Blue header (RGB)
  textColor: 255,            // White text
  fontStyle: 'bold',
  fontSize: 10,
},
```

### **Excel Styling:**
```typescript
// Add more formatting
ws['A1'].s = {
  font: { bold: true, sz: 16 },
  fill: { fgColor: { rgb: "3B82F6" } }
};
```

### **Add Company Logo to PDF:**
```typescript
// In generatePDF function
const imgData = 'data:image/png;base64,...';
doc.addImage(imgData, 'PNG', 160, 10, 30, 30);
```

---

## 📈 **Performance Tips**

### **Large Datasets:**
1. **Limit records** - Add `.limit(1000)` to queries
2. **Pagination** - Generate multiple reports for large datasets
3. **Background processing** - For very large reports, use server-side generation

### **File Sizes:**
- **PDF:** ~50KB per 100 rows
- **Excel:** ~20KB per 100 rows
- **CSV:** ~10KB per 100 rows

---

## 🐛 **Troubleshooting**

### **Issue: "Could not find relationship in schema cache"**
**Solution:** Fixed! The report generators now use separate queries instead of relational joins.
- ✅ Fetches data in two steps (records + profiles)
- ✅ Manually joins data using Maps for performance
- ✅ No longer relies on Supabase foreign key relationships

### **Issue: "Failed to generate report"**
**Solution:** Check browser console for specific error. Common causes:
- Missing database permissions
- Invalid date range
- No data matching filters

### **Issue: PDF not downloading**
**Solution:** 
- Check popup blocker settings
- Ensure HTTPS (some browsers block downloads on HTTP)
- Try different browser

### **Issue: Excel file corrupted**
**Solution:**
- Ensure all data is properly formatted
- Check for invalid characters in text
- Try CSV format instead

---

## 🔮 **Future Enhancements**

### **Planned:**
- [ ] Schedule reports (daily/weekly/monthly)
- [ ] Email reports automatically
- [ ] Save report templates
- [ ] Report history/archive
- [ ] Charts in PDF reports
- [ ] Multi-sheet Excel reports
- [ ] Conditional formatting
- [ ] Report dashboard/analytics

---

## 💡 **Pro Tips**

1. **Use Excel for analysis** - Editable, can add formulas
2. **Use PDF for sharing** - Professional, read-only
3. **Use CSV for importing** - Universal format
4. **Save filter combinations** - Custom report builder
5. **Test with small datasets first** - Verify output before large exports

---

## ✅ **What's Working Now:**

✅ **PDF Generation** - Professional reports with headers, tables, page numbers  
✅ **Excel Generation** - Editable spreadsheets with formatting  
✅ **CSV Generation** - Universal data files  
✅ **Attendance Reports** - Clock-in/out, hours, overtime  
✅ **Leave Reports** - Requests, balances, trends  
✅ **Payroll Reports** - Salary, deductions, net pay  
✅ **Employee Reports** - Roster, headcount, new joiners  
✅ **Performance Reports** - KPIs, punctuality, productivity  
✅ **Date Range Filtering** - Custom or quick filters  
✅ **Department Filtering** - Specific or all departments  
✅ **Auto-downloads** - Files save automatically  
✅ **Proper formatting** - Dates, numbers, null values  
✅ **Error handling** - User-friendly error messages  

---

**The report generation system is fully functional! Test it now by generating a report! 🎊**

