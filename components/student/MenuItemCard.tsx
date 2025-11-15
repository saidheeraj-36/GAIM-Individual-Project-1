import React from 'react';
import { MenuItem } from '../../types';
import { useShop } from '../../context/ShopContext';

interface MenuItemCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

const QuantityStepper: React.FC<{ itemId: number }> = ({ itemId }) => {
    const { getDefaultItemQuantity, incrementDefaultItem, decrementDefaultItem } = useShop();
    const quantity = getDefaultItemQuantity(itemId);

    if (quantity === 0) {
        return (
            <button 
                onClick={(e) => { e.stopPropagation(); incrementDefaultItem(itemId); }}
                className="w-full bg-orange-100 text-orange-600 font-semibold py-2 px-4 rounded-lg hover:bg-orange-200 transition-colors flex items-center justify-center border border-orange-200"
            >
                Add
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </button>
        );
    }
    
    return (
        <div className="flex items-center justify-center space-x-2">
             <button 
                onClick={(e) => { e.stopPropagation(); decrementDefaultItem(itemId); }}
                className="bg-orange-500 text-white rounded-md w-8 h-8 flex items-center justify-center text-lg font-bold"
            >
                -
            </button>
            <span className="text-lg font-semibold w-8 text-center">{quantity}</span>
             <button 
                onClick={(e) => { e.stopPropagation(); incrementDefaultItem(itemId); }}
                className="bg-orange-500 text-white rounded-md w-8 h-8 flex items-center justify-center text-lg font-bold"
            >
                +
            </button>
        </div>
    )
}


const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onSelect }) => {
  return (
    <div 
      onClick={() => item.isAvailable && onSelect(item)} 
      className={`bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 relative ${item.isAvailable ? 'hover:shadow-xl hover:-translate-y-1 cursor-pointer' : 'opacity-60 bg-gray-50'}`}
    >
      {item.isBestseller && (
         <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-bl-lg">
          Bestseller
        </div>
      )}
      <div className="p-5">
        <div className="flex justify-between items-start">
          <div className="pr-4">
            <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
            {item.volume && <p className="text-sm text-gray-500">{item.volume}</p>}
          </div>
          <span className="text-lg font-bold text-green-600 flex-shrink-0">₹{item.price}</span>
        </div>
        {!item.isAvailable && <p className="text-sm text-red-500 font-medium mt-2">Currently Unavailable</p>}
      </div>
      {item.isAvailable && (
        <div className="px-5 pb-5">
            <QuantityStepper itemId={item.id} />
        </div>
      )}
    </div>
  );
};

export default MenuItemCard;