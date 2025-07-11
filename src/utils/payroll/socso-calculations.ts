
export const calculateSOCSO = (grossPay: number): number => {
  // SOCSO contributions only apply to wages ≤ RM4,000
  if (grossPay > 4000) {
    console.log(`SOCSO Calculation: Gross Pay RM${grossPay} exceeds ceiling, no contribution required`);
    return 0;
  }

  // Simplified calculation - will be replaced with proper table lookup
  let contribution = 0;
  if (grossPay <= 30) contribution = 0.10;
  else if (grossPay <= 50) contribution = 0.15;
  else if (grossPay <= 70) contribution = 0.20;
  else if (grossPay <= 100) contribution = 0.30;
  else if (grossPay <= 140) contribution = 0.40;
  else if (grossPay <= 200) contribution = 0.60;
  else if (grossPay <= 300) contribution = 0.85;
  else if (grossPay <= 400) contribution = 1.10;
  else if (grossPay <= 500) contribution = 1.40;
  else if (grossPay <= 600) contribution = 1.70;
  else if (grossPay <= 700) contribution = 2.00;
  else if (grossPay <= 800) contribution = 2.30;
  else if (grossPay <= 900) contribution = 2.60;
  else if (grossPay <= 1000) contribution = 2.95;
  else if (grossPay <= 1100) contribution = 3.25;
  else if (grossPay <= 1200) contribution = 3.55;
  else if (grossPay <= 1300) contribution = 3.85;
  else if (grossPay <= 1400) contribution = 4.15;
  else if (grossPay <= 1500) contribution = 4.35;
  else if (grossPay <= 1600) contribution = 4.65;
  else if (grossPay <= 1700) contribution = 4.95;
  else if (grossPay <= 1800) contribution = 5.25;
  else if (grossPay <= 1900) contribution = 5.55;
  else if (grossPay <= 2000) contribution = 6.05;
  else if (grossPay <= 2100) contribution = 6.35;
  else if (grossPay <= 2200) contribution = 6.65;
  else if (grossPay <= 2300) contribution = 6.95;
  else if (grossPay <= 2400) contribution = 7.25;
  else if (grossPay <= 2500) contribution = 7.75;
  else if (grossPay <= 2600) contribution = 8.05;
  else if (grossPay <= 2700) contribution = 8.35;
  else if (grossPay <= 2800) contribution = 8.65;
  else if (grossPay <= 2900) contribution = 8.95;
  else if (grossPay <= 3000) contribution = 9.45;
  else if (grossPay <= 3100) contribution = 9.75;
  else if (grossPay <= 3200) contribution = 10.05;
  else if (grossPay <= 3300) contribution = 10.35;
  else if (grossPay <= 3400) contribution = 10.65;
  else if (grossPay <= 3500) contribution = 11.15;
  else if (grossPay <= 3600) contribution = 11.45;
  else if (grossPay <= 3700) contribution = 11.75;
  else if (grossPay <= 3800) contribution = 12.05;
  else if (grossPay <= 3900) contribution = 12.35;
  else if (grossPay <= 4000) contribution = 12.85;

  console.log(`SOCSO Calculation: Gross Pay: RM${grossPay}, Employee Contribution: RM${contribution.toFixed(2)}`);
  return contribution;
};
