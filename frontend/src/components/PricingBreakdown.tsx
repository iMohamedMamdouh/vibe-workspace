import React from 'react';
import { Clock, Calculator } from 'lucide-react';
import { calculateSessionPrice } from '../utils/pricingCalculator';

interface PricingBreakdownProps {
  duration: string; // e.g., "2h 30m"
  totalHours: number;
  studyCost: number;
  firstHourPrice: number;
  secondHourPrice: number;
  subsequentHourPrice: number;
}

const PricingBreakdown: React.FC<PricingBreakdownProps> = ({
  duration,
  totalHours,
  studyCost,
  firstHourPrice,
  secondHourPrice,
  subsequentHourPrice,
}) => {
  const { total: calculatedTotal, breakdown } = calculateSessionPrice(
    totalHours,
    firstHourPrice,
    secondHourPrice,
    subsequentHourPrice
  );

  return (
    <div className="bg-beige-50 rounded-xl p-4">
      <div className="flex items-center mb-3">
        <Calculator className="w-5 h-5 text-brown-600 mr-2" />
        <h4 className="font-semibold text-brown-800">Pricing Breakdown</h4>
      </div>
      
      <div className="space-y-2">
        {breakdown.map((item, index) => (
          <div key={index} className="flex justify-between items-center">
            <div>
              <span className="text-brown-800">{item.description}</span>
              {item.note && (
                <span className="text-xs text-brown-500 ml-2">({item.note})</span>
              )}
            </div>
            <span className="font-medium text-brown-800">
              {item.price.toFixed(2)} LE
            </span>
          </div>
        ))}
        
        <div className="border-t border-beige-300 pt-2 mt-3">
          <div className="flex justify-between items-center font-semibold text-brown-800">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              Total Study Cost ({duration})
            </div>
            <span className="text-lg">{calculatedTotal.toFixed(2)} LE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingBreakdown;
