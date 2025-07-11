
export const calculateMTD = (grossPay: number): number => {
  // Simplified MTD calculation - will be replaced with configurable tax tables later
  const annualIncome = grossPay * 12;
  const personalRelief = 12000;
  const chargeableIncome = Math.max(0, annualIncome - personalRelief);
  
  console.log(`MTD Calculation: Annual Income: RM${annualIncome}, Chargeable Income: RM${chargeableIncome}`);
  
  if (chargeableIncome === 0) return 0;

  let tax = 0;
  let remainingIncome = chargeableIncome;

  // Simplified progressive tax brackets - will be configurable later
  const brackets = [
    { max: 5000, rate: 0 },
    { max: 20000, rate: 1 },
    { max: 35000, rate: 3 },
    { max: 50000, rate: 8 },
    { max: 70000, rate: 13 },
    { max: 100000, rate: 21 },
    { max: 250000, rate: 24 },
    { max: 400000, rate: 24.5 },
    { max: 600000, rate: 25 },
    { max: 1000000, rate: 26 },
    { max: 2000000, rate: 28 },
    { max: Infinity, rate: 30 }
  ];

  let previousMax = 0;
  for (const bracket of brackets) {
    if (remainingIncome <= 0) break;
    
    const bracketWidth = bracket.max === Infinity ? remainingIncome : Math.min(bracket.max - previousMax, remainingIncome);
    if (bracketWidth > 0) {
      const bracketTax = bracketWidth * (bracket.rate / 100);
      tax += bracketTax;
      remainingIncome -= bracketWidth;
    }
    previousMax = bracket.max;
    
    if (bracket.max === Infinity) break;
  }

  const monthlyMTD = tax / 12;
  console.log(`MTD Calculation: Annual Tax: RM${tax.toFixed(2)}, Monthly MTD: RM${monthlyMTD.toFixed(2)}`);
  
  return Math.round(monthlyMTD * 100) / 100;
};
