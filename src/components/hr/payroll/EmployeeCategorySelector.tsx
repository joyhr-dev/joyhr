
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { EMPLOYEE_CATEGORY_TAX_RATES } from '@/types/mtd';

interface EmployeeCategorySelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

export const EmployeeCategorySelector: React.FC<EmployeeCategorySelectorProps> = ({
  value,
  onValueChange,
  disabled = false
}) => {
  const categoryOptions = [
    {
      value: 'normal',
      label: 'Normal',
      description: 'Progressive tax rates (0-30%)',
      explanation: 'Regular remuneration calculation using progressive tax rates from the mtd_tax_brackets_2025 table',
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    {
      value: 'non_resident',
      label: 'Non-Resident',
      description: '30% flat tax rate',
      explanation: 'For employees not resident or unknown residency - taxed at a flat rate of 30% on chargeable income',
      badgeColor: 'bg-red-100 text-red-800'
    },
    {
      value: 'rep',
      label: 'REP',
      description: '15% flat tax rate',
      explanation: 'Returning Expert Program - Taxed at 15% on chargeable income for five consecutive years. If chargeable income does not exceed RM35,000, eligible for self and spouse rebate of RM400 each (total RM800).',
      badgeColor: 'bg-green-100 text-green-800'
    },
    {
      value: 'knowledge_worker',
      label: 'Knowledge Worker',
      description: '15% flat tax rate',
      explanation: 'Knowledge Worker in Specified Region - Taxed at 15% on chargeable income from employment with designated companies. If chargeable income does not exceed RM35,000, eligible for self and spouse rebate of RM400 each (total RM800).',
      badgeColor: 'bg-purple-100 text-purple-800'
    },
    {
      value: 'c_suite',
      label: 'C-Suite',
      description: '15% flat tax rate',
      explanation: 'Resident, non-citizen C-Suite position - Taxed at flat 15% on chargeable income with no rebate eligibility.',
      badgeColor: 'bg-orange-100 text-orange-800'
    }
  ];

  const selectedOption = categoryOptions.find(option => option.value === value);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Label htmlFor="employee-category">Employee Category</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Info className="h-4 w-4 text-muted-foreground cursor-help" />
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-3">
              <h4 className="font-medium">Python-Compatible Tax Category Explanations</h4>
              <div className="space-y-2 text-sm">
                {categoryOptions.map((option) => (
                  <div key={option.value} className="border-b pb-2 last:border-b-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{option.label}</span>
                      <Badge className={`text-xs ${option.badgeColor}`}>
                        {option.description}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-xs">{option.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select employee category">
            {selectedOption && (
              <div className="flex items-center justify-between w-full">
                <span>{selectedOption.label}</span>
                <Badge className={`text-xs ml-2 ${selectedOption.badgeColor}`}>
                  {selectedOption.description}
                </Badge>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {categoryOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex flex-col items-start">
                <div className="flex items-center justify-between w-full">
                  <span className="font-medium">{option.label}</span>
                  <Badge className={`text-xs ml-2 ${option.badgeColor}`}>
                    {option.description}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground mt-1">
                  {option.explanation}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedOption && (
        <div className="p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={selectedOption.badgeColor}>
              {selectedOption.description}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {selectedOption.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
