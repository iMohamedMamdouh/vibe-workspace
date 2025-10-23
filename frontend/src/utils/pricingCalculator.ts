export interface PricingBreakdownItem {
  description: string;
  price: number;
  note: string;
}

export const calculateSessionPrice = (
  totalHours: number,
  firstHourPrice: number,
  secondHourPrice: number,
  subsequentHourPrice: number
): { total: number; breakdown: PricingBreakdownItem[] } => {
  const breakdown: PricingBreakdownItem[] = [];
  
  if (totalHours <= 1) {
    breakdown.push({
      description: `First hour (${formatHours(totalHours)})`,
      price: firstHourPrice,
      note: totalHours <= 1 ? 'Full first hour rate' : ''
    });
    return { total: firstHourPrice, breakdown };
  }

  // First hour
  breakdown.push({
    description: 'First hour',
    price: firstHourPrice,
    note: ''
  });

  let totalPrice = firstHourPrice;
  const remainingHours = totalHours - 1;

  // Second hour
  if (remainingHours <= 0.166) { // up to 10 minutes
    breakdown.push({
      description: `Extra ${Math.round(remainingHours * 60)} minutes`,
      price: 0,
      note: 'No charge (≤10 min)'
    });
  } else if (remainingHours <= 0.583) { // 10-35 minutes
    const halfPrice = secondHourPrice / 2;
    breakdown.push({
      description: `Extra ${Math.round(remainingHours * 60)} minutes`,
      price: halfPrice,
      note: 'Half price (10-35 min)'
    });
    totalPrice += halfPrice;
  } else if (remainingHours <= 1) { // more than 35 minutes but less than full hour
    breakdown.push({
      description: `Extra ${Math.round(remainingHours * 60)} minutes`,
      price: secondHourPrice,
      note: 'Full price (>35 min)'
    });
    totalPrice += secondHourPrice;
  } else {
    // Full second hour
    breakdown.push({
      description: 'Second hour',
      price: secondHourPrice,
      note: ''
    });
    totalPrice += secondHourPrice;

    // Additional hours beyond second
    const extraHours = remainingHours - 1;
    if (extraHours > 0) {
      const fullExtraHours = Math.floor(extraHours);
      const extraFraction = extraHours - fullExtraHours;

      if (fullExtraHours > 0) {
        const additionalCost = fullExtraHours * subsequentHourPrice;
        breakdown.push({
          description: `${fullExtraHours} additional hour${fullExtraHours > 1 ? 's' : ''}`,
          price: additionalCost,
          note: ''
        });
        totalPrice += additionalCost;
      }

      if (extraFraction > 0.166 && extraFraction <= 0.583) {
        const halfPrice = subsequentHourPrice / 2;
        breakdown.push({
          description: `Extra ${Math.round(extraFraction * 60)} minutes`,
          price: halfPrice,
          note: 'Half price (10-35 min)'
        });
        totalPrice += halfPrice;
      } else if (extraFraction > 0.583) {
        breakdown.push({
          description: `Extra ${Math.round(extraFraction * 60)} minutes`,
          price: subsequentHourPrice,
          note: 'Full price (>35 min)'
        });
        totalPrice += subsequentHourPrice;
      }
    }
  }

  return { total: totalPrice, breakdown };
};

export const formatHours = (hours: number): string => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
};
