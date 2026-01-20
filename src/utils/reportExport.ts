import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { format } from 'date-fns';

export interface ReportData {
  title: string;
  companyName?: string;
  dateRange?: { from: Date; to: Date };
  columns: string[];
  rows: any[][];
  metadata?: {
    generatedBy?: string;
    department?: string;
    filters?: string[];
  };
}

/**
 * Generate PDF Report
 * Uses jsPDF with autoTable for professional table formatting
 */
export const generatePDF = (data: ReportData) => {
  const doc = new jsPDF();
  
  // Add company logo or header
  doc.setFontSize(20);
  doc.setTextColor(59, 130, 246); // Blue color
  doc.text(data.companyName || 'Company Report', 14, 20);
  
  // Report Title
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text(data.title, 14, 30);
  
  // Metadata
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  let yPos = 38;
  
  if (data.dateRange) {
    doc.text(
      `Period: ${format(data.dateRange.from, 'MMM dd, yyyy')} - ${format(data.dateRange.to, 'MMM dd, yyyy')}`,
      14,
      yPos
    );
    yPos += 6;
  }
  
  if (data.metadata?.department) {
    doc.text(`Department: ${data.metadata.department}`, 14, yPos);
    yPos += 6;
  }
  
  doc.text(`Generated: ${format(new Date(), 'MMM dd, yyyy HH:mm')}`, 14, yPos);
  yPos += 6;
  
  if (data.metadata?.generatedBy) {
    doc.text(`By: ${data.metadata.generatedBy}`, 14, yPos);
    yPos += 10;
  } else {
    yPos += 10;
  }
  
  // Table
  autoTable(doc, {
    head: [data.columns],
    body: data.rows,
    startY: yPos,
    theme: 'grid',
    headStyles: {
      fillColor: [59, 130, 246], // Blue header
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 10,
    },
    bodyStyles: {
      fontSize: 9,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250], // Light gray for alternate rows
    },
    margin: { top: yPos, left: 14, right: 14 },
  });
  
  // Footer with page numbers
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }
  
  // Download
  const filename = `${data.title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
  doc.save(filename);
};

/**
 * Generate Excel Report
 * Uses xlsx for Excel file generation with formatting
 */
export const generateExcel = (data: ReportData) => {
  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // Create worksheet data
  const wsData: any[][] = [];
  
  // Add title row
  wsData.push([data.title]);
  wsData.push([]); // Empty row
  
  // Add metadata
  if (data.companyName) {
    wsData.push(['Company:', data.companyName]);
  }
  
  if (data.dateRange) {
    wsData.push([
      'Period:',
      `${format(data.dateRange.from, 'MMM dd, yyyy')} - ${format(data.dateRange.to, 'MMM dd, yyyy')}`
    ]);
  }
  
  if (data.metadata?.department) {
    wsData.push(['Department:', data.metadata.department]);
  }
  
  wsData.push(['Generated:', format(new Date(), 'MMM dd, yyyy HH:mm')]);
  
  if (data.metadata?.generatedBy) {
    wsData.push(['By:', data.metadata.generatedBy]);
  }
  
  wsData.push([]); // Empty row
  
  // Add headers
  wsData.push(data.columns);
  
  // Add data rows
  data.rows.forEach(row => {
    wsData.push(row);
  });
  
  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Set column widths
  const colWidths = data.columns.map(() => ({ wch: 15 }));
  ws['!cols'] = colWidths;
  
  // Style the title row (merge cells)
  if (!ws['!merges']) ws['!merges'] = [];
  ws['!merges'].push({
    s: { r: 0, c: 0 },
    e: { r: 0, c: data.columns.length - 1 }
  });
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  
  // Download
  const filename = `${data.title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd_HHmmss')}.xlsx`;
  XLSX.writeFile(wb, filename);
};

/**
 * Generate CSV Report
 * Uses PapaParse for proper CSV formatting
 */
export const generateCSV = (data: ReportData) => {
  // Create CSV data with metadata header
  const csvData: any[][] = [];
  
  // Add metadata as comments
  csvData.push([`# ${data.title}`]);
  if (data.companyName) {
    csvData.push([`# Company: ${data.companyName}`]);
  }
  if (data.dateRange) {
    csvData.push([
      `# Period: ${format(data.dateRange.from, 'MMM dd, yyyy')} - ${format(data.dateRange.to, 'MMM dd, yyyy')}`
    ]);
  }
  csvData.push([`# Generated: ${format(new Date(), 'MMM dd, yyyy HH:mm')}`]);
  csvData.push([]); // Empty row
  
  // Add headers
  csvData.push(data.columns);
  
  // Add data rows
  data.rows.forEach(row => {
    csvData.push(row);
  });
  
  // Convert to CSV
  const csv = Papa.unparse(csvData);
  
  // Create blob and download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  const filename = `${data.title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`;
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Main export function that routes to the appropriate generator
 */
export const exportReport = (
  format: 'pdf' | 'excel' | 'csv',
  data: ReportData
) => {
  switch (format) {
    case 'pdf':
      generatePDF(data);
      break;
    case 'excel':
      generateExcel(data);
      break;
    case 'csv':
      generateCSV(data);
      break;
    default:
      console.error('Unsupported export format:', format);
  }
};

/**
 * Helper function to fetch report data from Supabase and format it
 */
export const prepareReportData = (
  rawData: any[],
  columns: { key: string; label: string }[],
  reportTitle: string,
  companyName?: string,
  dateRange?: { from: Date; to: Date },
  metadata?: ReportData['metadata']
): ReportData => {
  // Extract column labels
  const columnLabels = columns.map(col => col.label);
  
  // Map data rows
  const rows = rawData.map(item => 
    columns.map(col => {
      const value = item[col.key];
      
      // Format dates
      if (value instanceof Date) {
        return format(value, 'MMM dd, yyyy');
      }
      
      // Format timestamps
      if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}T/)) {
        return format(new Date(value), 'MMM dd, yyyy HH:mm');
      }
      
      // Format numbers
      if (typeof value === 'number') {
        return value.toFixed(2);
      }
      
      return value || '-';
    })
  );
  
  return {
    title: reportTitle,
    companyName,
    dateRange,
    columns: columnLabels,
    rows,
    metadata,
  };
};






