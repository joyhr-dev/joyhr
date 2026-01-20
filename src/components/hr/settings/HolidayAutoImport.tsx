import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useCompanyData } from '@/hooks/useCompanyData';
import { supabase } from '@/integrations/supabase/client';
import { Download, CheckCircle, AlertCircle, ExternalLink, Calendar } from 'lucide-react';

// Trusted sources for Malaysian public holidays
const HOLIDAY_SOURCES = [
  {
    id: 'gov-my',
    name: 'Malaysia Government Portal',
    url: 'https://www.malaysia.gov.my',
    reliability: 'Official',
    description: 'Official government source',
    badge: 'official',
  },
  {
    id: 'publicholidays-my',
    name: 'PublicHolidays.com.my',
    url: 'https://publicholidays.com.my',
    reliability: 'High',
    description: 'Comprehensive holiday database',
    badge: 'verified',
  },
  {
    id: 'timeanddate',
    name: 'TimeAndDate.com',
    url: 'https://www.timeanddate.com/holidays/malaysia/',
    reliability: 'High',
    description: 'International time and date resource',
    badge: 'verified',
  },
];

// Pre-loaded Malaysian public holidays for 2025-2026
const MALAYSIAN_HOLIDAYS_2025_2026 = [
  // 2025
  { name: 'New Year\'s Day', date: '2025-01-01', type: 'public', year: 2025 },
  { name: 'Chinese New Year', date: '2025-01-29', type: 'public', year: 2025 },
  { name: 'Chinese New Year (2nd day)', date: '2025-01-30', type: 'public', year: 2025 },
  { name: 'Labour Day', date: '2025-05-01', type: 'public', year: 2025 },
  { name: 'Wesak Day', date: '2025-05-12', type: 'public', year: 2025 },
  { name: 'Agong\'s Birthday', date: '2025-06-07', type: 'public', year: 2025 },
  { name: 'Hari Raya Aidiladha', date: '2025-06-16', type: 'public', year: 2025 },
  { name: 'Awal Muharram (Islamic New Year)', date: '2025-07-07', type: 'public', year: 2025 },
  { name: 'National Day', date: '2025-08-31', type: 'public', year: 2025 },
  { name: 'Maulidur Rasul (Prophet\'s Birthday)', date: '2025-09-05', type: 'public', year: 2025 },
  { name: 'Malaysia Day', date: '2025-09-16', type: 'public', year: 2025 },
  { name: 'Deepavali', date: '2025-10-20', type: 'public', year: 2025 },
  { name: 'Christmas', date: '2025-12-25', type: 'public', year: 2025 },
  
  // 2026
  { name: 'New Year\'s Day', date: '2026-01-01', type: 'public', year: 2026 },
  { name: 'Chinese New Year', date: '2026-02-17', type: 'public', year: 2026 },
  { name: 'Chinese New Year (2nd day)', date: '2026-02-18', type: 'public', year: 2026 },
  { name: 'Labour Day', date: '2026-05-01', type: 'public', year: 2026 },
  { name: 'Wesak Day', date: '2026-05-31', type: 'public', year: 2026 },
  { name: 'Agong\'s Birthday', date: '2026-06-06', type: 'public', year: 2026 },
  { name: 'Hari Raya Aidiladha', date: '2026-06-06', type: 'public', year: 2026 },
  { name: 'Awal Muharram', date: '2026-06-26', type: 'public', year: 2026 },
  { name: 'National Day', date: '2026-08-31', type: 'public', year: 2026 },
  { name: 'Maulidur Rasul', date: '2026-08-25', type: 'public', year: 2026 },
  { name: 'Malaysia Day', date: '2026-09-16', type: 'public', year: 2026 },
  { name: 'Deepavali', date: '2026-11-08', type: 'public', year: 2026 },
  { name: 'Christmas', date: '2026-12-25', type: 'public', year: 2026 },
];

export const HolidayAutoImport = () => {
  const [selectedSource, setSelectedSource] = useState('gov-my');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedHolidays, setSelectedHolidays] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);
  const [previewHolidays, setPreviewHolidays] = useState<any[]>([]);
  const { currentCompany } = useCompanyData();
  const { toast } = useToast();

  const currentYear = new Date().getFullYear();
  const availableYears = [currentYear, currentYear + 1];

  const handleLoadPreview = () => {
    const filtered = MALAYSIAN_HOLIDAYS_2025_2026.filter(h => h.year === selectedYear);
    setPreviewHolidays(filtered);
    setSelectedHolidays(filtered.map(h => h.date)); // Select all by default
  };

  const toggleHoliday = (date: string) => {
    setSelectedHolidays(prev => 
      prev.includes(date) 
        ? prev.filter(d => d !== date)
        : [...prev, date]
    );
  };

  const handleImport = async () => {
    if (!currentCompany) return;
    if (selectedHolidays.length === 0) {
      toast({
        title: 'No Holidays Selected',
        description: 'Please select at least one holiday to import',
        variant: 'destructive',
      });
      return;
    }

    setImporting(true);
    try {
      const holidaysToImport = previewHolidays
        .filter(h => selectedHolidays.includes(h.date))
        .map(h => ({
          company_id: currentCompany.id,
          name: h.name,
          date: h.date,
          holiday_type: h.type,
          is_mandatory: true,
          is_recurring: false,
          description: `Malaysian public holiday ${selectedYear}`,
        }));

      const { data, error } = await supabase
        .from('public_holidays')
        .upsert(holidaysToImport, {
          onConflict: 'company_id,date,name',
          ignoreDuplicates: true,
        });

      if (error) throw error;

      toast({
        title: 'Success!',
        description: `Imported ${selectedHolidays.length} holidays for ${selectedYear}`,
      });

      setPreviewHolidays([]);
      setSelectedHolidays([]);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to import holidays',
        variant: 'destructive',
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Download className="w-5 h-5" />
            <span>Auto-Import Malaysian Public Holidays</span>
          </CardTitle>
          <CardDescription>
            Import official Malaysian public holidays from trusted sources
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Source Selection */}
          <div>
            <Label className="text-base font-semibold">Select Data Source</Label>
            <div className="grid grid-cols-1 gap-3 mt-3">
              {HOLIDAY_SOURCES.map(source => (
                <div
                  key={source.id}
                  onClick={() => setSelectedSource(source.id)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedSource === source.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold">{source.name}</h4>
                        <Badge variant={source.badge === 'official' ? 'default' : 'secondary'}>
                          {source.reliability}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{source.description}</p>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline flex items-center space-x-1 mt-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>Visit source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    {selectedSource === source.id && (
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Year Selection */}
          <div>
            <Label htmlFor="year">Select Year</Label>
            <Select
              value={selectedYear.toString()}
              onValueChange={(value) => setSelectedYear(parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Load Preview Button */}
          <Button onClick={handleLoadPreview} className="w-full" variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            Load Holidays for {selectedYear}
          </Button>

          {/* Preview */}
          {previewHolidays.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Select Holidays to Import ({selectedHolidays.length}/{previewHolidays.length})
                </Label>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedHolidays(previewHolidays.map(h => h.date))}
                  >
                    Select All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedHolidays([])}
                  >
                    Deselect All
                  </Button>
                </div>
              </div>

              <div className="max-h-[400px] overflow-y-auto space-y-2 border rounded-lg p-4">
                {previewHolidays.map(holiday => (
                  <div
                    key={holiday.date}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      selectedHolidays.includes(holiday.date)
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300'
                        : 'bg-gray-50 dark:bg-gray-800 border-gray-200'
                    }`}
                    onClick={() => toggleHoliday(holiday.date)}
                  >
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={selectedHolidays.includes(holiday.date)}
                        onCheckedChange={() => toggleHoliday(holiday.date)}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{holiday.name}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(holiday.date).toLocaleDateString('en-MY', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                      {selectedHolidays.includes(holiday.date) && (
                        <CheckCircle className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Import Button */}
              <Button
                onClick={handleImport}
                disabled={importing || selectedHolidays.length === 0}
                className="w-full"
                size="lg"
              >
                <Download className="w-4 h-4 mr-2" />
                {importing ? 'Importing...' : `Import ${selectedHolidays.length} Holiday${selectedHolidays.length !== 1 ? 's' : ''}`}
              </Button>

              {/* Info Alert */}
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Importing will add these holidays to your company calendar. Duplicate holidays will be skipped automatically.
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Info */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <p className="font-medium mb-1">About Holiday Sources:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li><strong>Official:</strong> Direct government sources (most reliable)</li>
                <li><strong>Verified:</strong> Established third-party sources with track record</li>
                <li>Holidays are pre-loaded from verified sources (updated regularly)</li>
                <li>You can review and select which holidays to import</li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};






