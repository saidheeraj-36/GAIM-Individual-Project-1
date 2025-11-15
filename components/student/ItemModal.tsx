import React, { useState, useMemo } from 'react';
import { MenuItem, NutritionInfo, SugarLevel, IceLevel } from '../../types';
import { useShop } from '../../context/ShopContext';

interface ItemModalProps {
  item: MenuItem;
  onClose: () => void;
}

const NutritionDisplay: React.FC<{ info?: NutritionInfo | null }> = ({ info }) => {
  if (!info) return <p className="text-xs text-gray-500 text-center">Nutritional info not available.</p>;
  return (
    <div className="grid grid-cols-3 gap-2 text-center mt-4">
      <div>
        <p className="font-semibold text-gray-700">{info.calories}</p>
        <p className="text-xs text-gray-500">Calories</p>
      </div>
      <div>
        <p className="font-semibold text-gray-700">{info.sugar}</p>
        <p className="text-xs text-gray-500">Sugar</p>
      </div>
      <div>
        <p className="font-semibold text-gray-700">{info.protein}</p>
        <p className="text-xs text-gray-500">Protein</p>
      </div>
    </div>
  );
};

interface SegmentedControlProps<T extends string> {
    options: { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
}

const SegmentedControl = <T extends string>({ options, value, onChange }: SegmentedControlProps<T>) => (
    <div className="flex w-full bg-gray-200 rounded-lg p-1">
        {options.map(option => (
            <button
                key={option.value}
                onClick={() => onChange(option.value)}
                className={`flex-1 capitalize text-sm font-semibold py-1.5 rounded-md transition-all duration-200 ${value === option.value ? 'bg-white shadow text-orange-600' : 'text-gray-600'}`}
            >
                {option.label}
            </button>
        ))}
    </div>
);

const ItemModal: React.FC<ItemModalProps> = ({ item, onClose }) => {
  const { addToCart } = useShop();
  const [sugarLevel, setSugarLevel] = useState<SugarLevel>('regular');
  const [iceLevel, setIceLevel] = useState<IceLevel>('regular');
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  
  const adjustedNutritionInfo = useMemo(() => {
    if (!item.nutritionInfo) {
      return null;
    }

    const baseCalories = parseInt(item.nutritionInfo.calories);
    const baseSugar = parseInt(item.nutritionInfo.sugar);
    
    let adjustedCalories = baseCalories;
    let adjustedSugar = baseSugar;

    switch (sugarLevel) {
      case 'less':
        // Reduce added sugar/calories. Assume 40% less sugar, 20% less calories.
        adjustedSugar = Math.round(baseSugar * 0.6);
        adjustedCalories = Math.round(baseCalories * 0.8);
        break;
      case 'none':
        // Drastically reduce added sugar/calories, accounting for natural content.
        adjustedSugar = Math.round(baseSugar * 0.2);
        adjustedCalories = Math.round(baseCalories * 0.6);
        break;
    }

    return {
      calories: `${adjustedCalories} kcal`,
      sugar: `${adjustedSugar}g`,
      protein: item.nutritionInfo.protein, // Protein stays the same
    };
  }, [item.nutritionInfo, sugarLevel]);


  const handleAddToCart = () => {
    addToCart({
      menuItem: item,
      quantity,
      customizations: { sugarLevel, iceLevel, notes },
    });
    onClose();
  };
  
  const total = item.price * quantity;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md transform transition-all duration-300 scale-95 animate-slide-up">
        <div className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
              <p className="text-gray-500">{item.volume}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">&times;</button>
          </div>

          <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg my-4">
            <h4 className="text-sm font-semibold text-gray-600 mb-2">Nutritional Info (Approx.)</h4>
            <NutritionDisplay info={adjustedNutritionInfo} />
          </div>

          <div className="space-y-4">
            <div>
                <h3 className="text-md font-semibold text-gray-700 mb-2">Sugar Level</h3>
                <SegmentedControl options={[{value: 'regular', label: 'Regular'}, {value: 'less', label: 'Less'}, {value: 'none', label: 'None'}]} value={sugarLevel} onChange={(value) => setSugarLevel(value as SugarLevel)} />
            </div>
            <div>
                <h3 className="text-md font-semibold text-gray-700 mb-2">Ice Level</h3>
                <SegmentedControl options={[{value: 'regular', label: 'Regular'}, {value: 'less', label: 'Less'}, {value: 'none', label: 'None'}]} value={iceLevel} onChange={(value) => setIceLevel(value as IceLevel)} />
            </div>
             <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any other instructions? (e.g., less sweet)"
                className="w-full mt-2 p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                rows={2}
              ></textarea>
          </div>
        </div>
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between rounded-b-2xl">
          <div className="flex items-center space-x-3">
             <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="bg-gray-200 text-gray-700 rounded-full w-8 h-8 flex items-center justify-center text-xl font-bold">-</button>
             <span className="text-xl font-bold w-8 text-center">{quantity}</span>
             <button onClick={() => setQuantity(q => q + 1)} className="bg-gray-200 text-gray-700 rounded-full w-8 h-8 flex items-center justify-center text-xl font-bold">+</button>
          </div>
          <button
            onClick={handleAddToCart}
            className="bg-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Add ({`₹${total}`})
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
        @keyframes slide-up { 0% { transform: translateY(20px) scale(0.98); } 100% { transform: translateY(0) scale(1); } }
        .animate-slide-up { animation: slide-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ItemModal;