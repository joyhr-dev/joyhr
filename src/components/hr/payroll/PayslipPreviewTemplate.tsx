import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Eye, 
  Download, 
  FileText,
  Calendar
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Employee, PayrollEntry } from '@/types/payroll';
import { useCompanyContext } from '@/hooks/useUnifiedCompany';
import { PayslipPrintPreview } from './PayslipPrintPreview';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface PayslipPreviewTemplateProps {
  employee: Employee;
  payrollEntry: PayrollEntry;
  companyData?: {
    name: string;
    address: string;
    phone: string;
    email: string;
    logo?: string;
  };
  previousMonthData?: PayrollEntry;
  previousYearData?: PayrollEntry;
  // Optional precomputed totals
  mtdCompanyCost?: number;
  ytdCompanyCost?: number;
}

interface PayslipSettings {
  includeYoYComparison: boolean;
  includeMoMComparison: boolean;
  includeCharts: boolean;
  includeDetailedBreakdown: boolean;
  templateStyle: 'corporate-standard' | 'modern-professional' | 'classic-business' | 'minimal-elegant' | 'comprehensive-detail';
  companyLogo: boolean;
  companyHeader: string;
  footerText: string;
  includeBarcode: boolean;
  employeePhoto: boolean;
  colorScheme: 'blue' | 'green' | 'purple' | 'orange';
  pageSize: 'A4' | 'A5';
  orientation: 'portrait' | 'landscape';
}

export const PayslipPreviewTemplate = ({
  employee,
  payrollEntry,
  companyData,
  previousMonthData,
  previousYearData,
  mtdCompanyCost,
  ytdCompanyCost
}: PayslipPreviewTemplateProps) => {
  const [settings, setSettings] = useState<PayslipSettings>({
    includeYoYComparison: false,
    includeMoMComparison: false,
    includeCharts: true,
    includeDetailedBreakdown: true,
    templateStyle: 'corporate-standard',
    companyLogo: true,
    companyHeader: '',
    footerText: '',
    includeBarcode: false,
    employeePhoto: false,
    colorScheme: 'blue',
    pageSize: 'A4',
    orientation: 'portrait'
  });

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const { toast } = useToast();
  const { currentCompany } = useCompanyContext();

  // Get company data from context or props (props override context)
  const effectiveCompanyData = companyData || (currentCompany ? {
    name: currentCompany.name,
    address: currentCompany.address ? 
      `${currentCompany.address}${currentCompany.city ? `, ${currentCompany.city}` : ''}${currentCompany.state ? `, ${currentCompany.state}` : ''}${currentCompany.postcode ? ` ${currentCompany.postcode}` : ''}${currentCompany.country ? `, ${currentCompany.country}` : ''}`.trim() : 
      'Company Address',
    phone: currentCompany.phone || 'N/A',
    email: currentCompany.email || 'N/A',
    logo: currentCompany.logo_url || undefined
  } : undefined);

  // Calculate company cost (salary + employer contributions)
  const calculateCompanyCost = (payrollEntry: PayrollEntry) => {
    return payrollEntry.gross_pay + 
           payrollEntry.statutory_deductions.epf_employer + 
           payrollEntry.statutory_deductions.socso_employer + 
           payrollEntry.statutory_deductions.eis_employer;
  };

  // Derive MTD/YTD company cost values
  const currentCompanyCost = calculateCompanyCost(payrollEntry);
  const computedMTD = typeof mtdCompanyCost === 'number' ? mtdCompanyCost : currentCompanyCost;
  const computedYTD = typeof ytdCompanyCost === 'number' ? ytdCompanyCost : undefined;

  // Generate PDF payslip
  const generatePDF = () => {
    // Set page size and orientation
    const orientation = settings.orientation === 'landscape' ? 'landscape' : 'portrait';
    const pageSize = settings.pageSize === 'A5' ? 'a5' : 'a4';
    
    const doc = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: pageSize
    });
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Color scheme
    const colors = {
      blue: { primary: [59, 130, 246], secondary: [239, 246, 255] },
      green: { primary: [34, 197, 94], secondary: [240, 253, 244] },
      purple: { primary: [147, 51, 234], secondary: [250, 245, 255] },
      orange: { primary: [249, 115, 22], secondary: [255, 247, 237] }
    };

    const colorScheme = colors[settings.colorScheme];

    // Header
    doc.setFillColor(colorScheme.primary[0], colorScheme.primary[1], colorScheme.primary[2]);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // Add company logo if available and enabled
    if (settings.companyLogo && effectiveCompanyData?.logo) {
      try {
        // Add logo image to PDF (requires image to be accessible)
        const logoImg = new Image();
        logoImg.crossOrigin = 'anonymous';
        logoImg.src = effectiveCompanyData.logo;
        
        // Note: jsPDF addImage requires the image to be loaded or base64
        // For now, we'll add a placeholder and note that full logo support requires base64 conversion
        // In production, you'd want to fetch the image and convert to base64 first
        doc.addImage(effectiveCompanyData.logo, 'PNG', 20, 5, 30, 10);
      } catch (error) {
        console.warn('Could not load logo image:', error);
      }
    }

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('PAYSLIP', effectiveCompanyData?.logo && settings.companyLogo ? 60 : 20, 25);

    // Optional barcode placeholder (top-right)
    if (settings.includeBarcode) {
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.3);
      // simple placeholder bars
      const bx = pageWidth - 50;
      const by = 10;
      doc.rect(bx, by, 35, 12);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('BARCODE', bx + 5, by + 8);
      doc.setTextColor(0, 0, 0);
    }

    // Company info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(effectiveCompanyData?.name || 'Company Name', 20, 50);
    doc.text(effectiveCompanyData?.address || 'Company Address', 20, 58);
    doc.text(`Tel: ${effectiveCompanyData?.phone || 'N/A'}`, 20, 66);
    doc.text(`Email: ${effectiveCompanyData?.email || 'N/A'}`, 20, 74);

    if (settings.companyHeader) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(settings.companyHeader, 20, 82);
      doc.setFont('helvetica', 'normal');
    }

    // Employee info
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Information', 20, 90);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${employee.full_name}`, 20, 100);
    doc.text(`Employee ID: ${employee.employee_id}`, 20, 108);
    doc.text(`Department: ${employee.department}`, 20, 116);
    doc.text(`Position: ${employee.position}`, 20, 124);

    // Payroll period
    doc.text(`Pay Period: ${payrollEntry.pay_period_start} to ${payrollEntry.pay_period_end}`, 20, 132);
    doc.text(`Pay Date: ${payrollEntry.pay_date}`, 20, 140);

    // Earnings table
    const earningsData = [
      ['Description', 'Amount (RM)'],
      ['Basic Salary', payrollEntry.basic_salary.toFixed(2)],
      ['Overtime', (payrollEntry.overtime || 0).toFixed(2)],
      ['Bonus', (payrollEntry.bonus || 0).toFixed(2)],
      ['Commission', (payrollEntry.commission || 0).toFixed(2)],
      ['Allowances', (payrollEntry.allowances || 0).toFixed(2)],
      ['Total Earnings', payrollEntry.gross_pay.toFixed(2)]
    ];

    (doc as any).autoTable({
      head: [earningsData[0]],
      body: earningsData.slice(1),
      startY: 150,
      theme: 'grid',
      headStyles: {
        fillColor: colorScheme.primary,
        textColor: 255,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 10
      }
    });

    // Deductions table
    const deductionsData = [
      ['Description', 'Employee', 'Employer', 'Total'],
      ['EPF', payrollEntry.statutory_deductions.epf_employee.toFixed(2), payrollEntry.statutory_deductions.epf_employer.toFixed(2), payrollEntry.statutory_deductions.epf.toFixed(2)],
      ['SOCSO', payrollEntry.statutory_deductions.socso_employee.toFixed(2), payrollEntry.statutory_deductions.socso_employer.toFixed(2), payrollEntry.statutory_deductions.socso.toFixed(2)],
      ['EIS', payrollEntry.statutory_deductions.eis_employee.toFixed(2), payrollEntry.statutory_deductions.eis_employer.toFixed(2), payrollEntry.statutory_deductions.eis.toFixed(2)],
      ['MTD', payrollEntry.statutory_deductions.mtd.toFixed(2), '-', payrollEntry.statutory_deductions.mtd.toFixed(2)],
      ['Total Deductions', '', '', payrollEntry.total_deductions.toFixed(2)]
    ];

    const earningsTableEnd = (doc as any).lastAutoTable.finalY || 200;
    
    (doc as any).autoTable({
      head: [deductionsData[0]],
      body: deductionsData.slice(1),
      startY: earningsTableEnd + 20,
      theme: 'grid',
      headStyles: {
        fillColor: colorScheme.primary,
        textColor: 255,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 10
      }
    });

    // Net pay summary
    const deductionsTableEnd = (doc as any).lastAutoTable.finalY || 300;
    
    doc.setFillColor(colorScheme.secondary[0], colorScheme.secondary[1], colorScheme.secondary[2]);
    doc.rect(20, deductionsTableEnd + 20, pageWidth - 40, 30, 'F');
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`NET PAY: RM ${payrollEntry.net_pay.toFixed(2)}`, 30, deductionsTableEnd + 40);

    // Company Cost Summary
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL COMPANY COST: RM ${currentCompanyCost.toFixed(2)}`, 20, deductionsTableEnd + 50);

    // MTD / YTD blocks
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`MTD Company Cost: RM ${computedMTD.toFixed(2)}`, 20, deductionsTableEnd + 70);
    if (typeof computedYTD === 'number') {
      doc.text(`YTD Company Cost: RM ${computedYTD.toFixed(2)}`, 20, deductionsTableEnd + 78);
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    if (settings.footerText) {
      doc.text(settings.footerText, 20, pageHeight - 27);
    }
    doc.text('This is a computer-generated payslip. No signature required.', 20, pageHeight - 20);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, pageHeight - 15);

    return doc;
  };

  const handleDownloadPDF = () => {
    try {
      const doc = generatePDF();
      doc.save(`payslip-${employee.employee_id}-${payrollEntry.pay_period_start}.pdf`);
      
      toast({
        title: "Payslip Downloaded",
        description: "Your payslip has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "There was an error generating the payslip. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handlePreview = () => {
    setIsPreviewOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Settings Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Payslip Template Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Template Style */}
          <div className="space-y-2">
            <Label>Template Style</Label>
            <Select 
              value={settings.templateStyle} 
              onValueChange={(value: 'corporate-standard' | 'modern-professional' | 'classic-business' | 'minimal-elegant' | 'comprehensive-detail') => 
                setSettings(prev => ({ ...prev, templateStyle: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="corporate-standard">Corporate Standard (No Graphics)</SelectItem>
                <SelectItem value="modern-professional">Modern Professional</SelectItem>
                <SelectItem value="classic-business">Classic Business</SelectItem>
                <SelectItem value="minimal-elegant">Minimal Elegant</SelectItem>
                <SelectItem value="comprehensive-detail">Comprehensive Detail</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {settings.templateStyle === 'corporate-standard' && 'Formal corporate format without decorative graphics'}
              {settings.templateStyle === 'modern-professional' && 'Clean modern design with subtle color accents'}
              {settings.templateStyle === 'classic-business' && 'Traditional business format with tables'}
              {settings.templateStyle === 'minimal-elegant' && 'Simple, elegant design with minimal styling'}
              {settings.templateStyle === 'comprehensive-detail' && 'Detailed layout with comprehensive information display'}
            </p>
          </div>

          {/* Color Scheme */}
          <div className="space-y-2">
            <Label>Color Scheme</Label>
            <Select 
              value={settings.colorScheme} 
              onValueChange={(value: 'blue' | 'green' | 'purple' | 'orange') => 
                setSettings(prev => ({ ...prev, colorScheme: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blue">Blue</SelectItem>
                <SelectItem value="green">Green</SelectItem>
                <SelectItem value="purple">Purple</SelectItem>
                <SelectItem value="orange">Orange</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Page Size and Orientation */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Page Size</Label>
              <Select 
                value={settings.pageSize} 
                onValueChange={(value: 'A4' | 'A5') => 
                  setSettings(prev => ({ ...prev, pageSize: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A4">A4</SelectItem>
                  <SelectItem value="A5">A5</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Orientation</Label>
              <Select 
                value={settings.orientation} 
                onValueChange={(value: 'portrait' | 'landscape') => 
                  setSettings(prev => ({ ...prev, orientation: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Landscape</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Company Branding */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Branding</Label>
            <div className="space-y-2">
              <Label>Company Header</Label>
              <Input
                value={settings.companyHeader}
                onChange={(e) => setSettings(prev => ({ ...prev, companyHeader: e.target.value }))}
                placeholder="Company header text to display on payslip"
              />
            </div>
            <div className="space-y-2">
              <Label>Footer Text</Label>
              <Input
                value={settings.footerText}
                onChange={(e) => setSettings(prev => ({ ...prev, footerText: e.target.value }))}
                placeholder="Footer notes or disclaimers"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show-logo">Show Company Logo</Label>
                <p className="text-sm text-muted-foreground">Display company logo if available</p>
              </div>
              <Switch
                id="show-logo"
                checked={settings.companyLogo}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, companyLogo: checked }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="include-barcode">Include Security Barcode</Label>
                <p className="text-sm text-muted-foreground">Add a security barcode on the payslip</p>
              </div>
              <Switch
                id="include-barcode"
                checked={settings.includeBarcode}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, includeBarcode: checked }))}
              />
            </div>
          </div>

          {/* Breakdown Options */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Breakdown Options</Label>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="detailed-breakdown">Detailed Breakdown</Label>
                <p className="text-sm text-muted-foreground">Show detailed salary components</p>
              </div>
              <Switch
                id="detailed-breakdown"
                checked={settings.includeDetailedBreakdown}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, includeDetailedBreakdown: checked }))}
              />
            </div>
          </div>

          {/* Data Availability Status */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">Data Availability</Label>
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">
                <Calendar className="w-3 h-3 mr-1" />
                MTD Data Available
              </Badge>
              <Badge variant={computedYTD ? "default" : "secondary"}>
                <Calendar className="w-3 h-3 mr-1" />
                YTD Data {computedYTD ? "Available" : "Not Available"}
              </Badge>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Preview Payslip
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto p-0">
                <DialogHeader className="px-6 pt-6">
                  <DialogTitle>Payslip Print Preview</DialogTitle>
                  <p className="text-sm text-muted-foreground mt-1">This is how your payslip will appear when printed or saved as PDF</p>
                </DialogHeader>
                <div className="p-6 bg-gray-100">
                  <div className="bg-white shadow-2xl mx-auto" style={{ maxWidth: settings.pageSize === 'A5' ? '148mm' : '210mm' }}>
                    <PayslipPrintPreview
                      employee={employee}
                      payrollEntry={payrollEntry}
                      companyData={effectiveCompanyData}
                      templateStyle={settings.templateStyle}
                      colorScheme={settings.colorScheme}
                      settings={settings}
                      mtdCompanyCost={computedMTD}
                      ytdCompanyCost={computedYTD}
                    />
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Button onClick={handleDownloadPDF} className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

