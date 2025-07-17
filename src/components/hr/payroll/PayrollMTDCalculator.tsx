const handleCalculateAllMTD = async () => {
  if (!employees || employees.length === 0) {
    toast({
      title: "No Employees",
      description: "No employees found to calculate MTD for.",
      variant: "destructive",
    });
    return;
  }

  setIsCalculating(true);
  try {
    console.log('🔥 Starting Python API MTD calculation for', employees.length, 'employees');

    const results = [];
    const currentMonth = new Date().getMonth() + 1;

    for (const employee of employees) {
      console.log(`💰 Processing MTD for ${employee.full_name}`);

      const requestBody = {
        basic_salary: employee.basic_salary || 0,
        ytd_income: employee.ytd_salary || 0,
        ytd_epf: employee.epf_accumulated_ytd || 0,
        epf_monthly: employee.epf_monthly_contribution || 0,
        months_remaining: employee.remaining_months || Math.max(0, 12 - currentMonth),
        ytd_mtd: employee.ytd_mtd || 0,
        ytd_zakat: employee.zakat_accumulated_ytd || 0,
        is_married: employee.is_married || false,
        spouse_is_working: employee.spouse_is_working || false,
        children_count: employee.number_of_children || employee.children_count || 0,
        is_disabled: employee.is_disabled || false,
        spouse_is_disabled: employee.spouse_is_disabled || false
      };

      const response = await fetch("http://localhost:8000/calculate-mtd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error("Failed to calculate MTD for " + employee.full_name);
      }

      const mtdResult = await response.json();

      results.push({
        employee_id: employee.id,
        employee_name: employee.full_name,
        tax_category: employee.tax_category || 'KA1',
        employee_category: employee.employee_category || 'RESIDENT',
        total_mtd: mtdResult.monthly_mtd,
        normal_mtd: mtdResult.monthly_mtd,
        additional_mtd: 0,
        estimated_annual_income: mtdResult.estimated_annual_income,
        annual_tax_liability: mtdResult.annual_tax_liability,
        effective_tax_rate: mtdResult.effective_tax_rate,
        tax_bracket_used: mtdResult.tax_bracket_used
      });

      console.log(`✅ Done: ${employee.full_name} → RM ${mtdResult.monthly_mtd.toFixed(2)}`);
    }

    setMtdResults(results);
    onMTDCalculated?.(results);

    toast({
      title: "MTD Calculation Complete",
      description: `Calculated MTD for ${employees.length} employees.`,
    });

  } catch (error) {
    console.error('❌ Error calculating MTD:', error);
    toast({
      title: "MTD Calculation Error",
      description: "Failed to calculate MTD. Please check your Python server and employee data.",
      variant: "destructive",
    });
  } finally {
    setIsCalculating(false);
  }
};
