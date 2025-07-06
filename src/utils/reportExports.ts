
import { useToast } from "@/hooks/use-toast";

export interface ReportData {
  title: string;
  headers: string[];
  data: (string | number)[][];
  summary?: { [key: string]: string | number };
}

export const exportToPDF = async (reportData: ReportData) => {
  // Create a simple HTML structure for PDF generation
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${reportData.title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #1f2937; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
        th { background-color: #f3f4f6; font-weight: bold; }
        .summary { background-color: #f8fafc; padding: 15px; margin: 20px 0; border-radius: 5px; }
        .summary h3 { margin: 0 0 10px 0; color: #374151; }
      </style>
    </head>
    <body>
      <h1>${reportData.title}</h1>
      <p>Generated on: ${new Date().toLocaleDateString()}</p>
      
      ${reportData.summary ? `
        <div class="summary">
          <h3>Summary</h3>
          ${Object.entries(reportData.summary).map(([key, value]) => 
            `<p><strong>${key}:</strong> ${value}</p>`
          ).join('')}
        </div>
      ` : ''}
      
      <table>
        <thead>
          <tr>
            ${reportData.headers.map(header => `<th>${header}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${reportData.data.map(row => 
            `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`
          ).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  // Create a blob and download
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reportData.title.replace(/\s+/g, '_')}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (reportData: ReportData) => {
  let csvContent = `${reportData.title}\n`;
  csvContent += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
  
  if (reportData.summary) {
    csvContent += "Summary:\n";
    Object.entries(reportData.summary).forEach(([key, value]) => {
      csvContent += `${key},${value}\n`;
    });
    csvContent += "\n";
  }
  
  // Headers
  csvContent += reportData.headers.join(',') + '\n';
  
  // Data rows
  reportData.data.forEach(row => {
    csvContent += row.map(cell => 
      typeof cell === 'string' && cell.includes(',') ? `"${cell}"` : cell
    ).join(',') + '\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reportData.title.replace(/\s+/g, '_')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToExcel = (reportData: ReportData) => {
  // Create HTML table format that Excel can interpret
  let htmlContent = `
    <html>
    <head>
      <meta charset="utf-8">
      <title>${reportData.title}</title>
    </head>
    <body>
      <h1>${reportData.title}</h1>
      <p>Generated on: ${new Date().toLocaleDateString()}</p>
      
      ${reportData.summary ? `
        <h3>Summary</h3>
        <table border="1">
          ${Object.entries(reportData.summary).map(([key, value]) => 
            `<tr><td><strong>${key}</strong></td><td>${value}</td></tr>`
          ).join('')}
        </table>
        <br/>
      ` : ''}
      
      <table border="1">
        <thead>
          <tr>
            ${reportData.headers.map(header => `<th>${header}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${reportData.data.map(row => 
            `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`
          ).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reportData.title.replace(/\s+/g, '_')}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const useReportExport = () => {
  const { toast } = useToast();

  const exportReport = async (reportData: ReportData, format: 'pdf' | 'csv' | 'excel') => {
    try {
      switch (format) {
        case 'pdf':
          await exportToPDF(reportData);
          toast({
            title: "PDF Export Complete",
            description: `${reportData.title} has been exported as PDF.`,
          });
          break;
        case 'csv':
          exportToCSV(reportData);
          toast({
            title: "CSV Export Complete",
            description: `${reportData.title} has been exported as CSV.`,
          });
          break;
        case 'excel':
          exportToExcel(reportData);
          toast({
            title: "Excel Export Complete",
            description: `${reportData.title} has been exported as Excel file.`,
          });
          break;
        default:
          throw new Error('Unsupported export format');
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: `Failed to export ${reportData.title}. Please try again.`,
        variant: "destructive",
      });
    }
  };

  return { exportReport };
};
