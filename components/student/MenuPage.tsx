import React, { useState, useMemo } from 'react';
import { useShop } from '../../context/ShopContext';
import { MenuCategory } from '../../types';
import MenuItemCard from './MenuItemCard';
import ItemModal from './ItemModal';
import { MenuItem } from '../../types';

const MenuPage: React.FC = () => {
  const { menu, shopSettings } = useShop();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  if (!shopSettings) {
    return null; // Or a loading spinner
  }

  if (!shopSettings.isOpen) {
    return (
      <div className="text-center p-8 bg-yellow-50 text-yellow-800 rounded-lg shadow-sm border border-yellow-200">
        <div className="text-5xl mb-4">🌙</div>
        <h2 className="text-3xl font-bold mb-2">Shop is currently closed</h2>
        <p className="text-lg">
          We're taking a short break!
          {shopSettings.backInMinutes > 0 && ` We'll be back in about ${shopSettings.backInMinutes} minutes.`}
        </p>
      </div>
    );
  }

  const lowercasedQuery = searchQuery.toLowerCase();
  
  const filteredBestsellers = menu
    .flatMap(c => c.items)
    .filter(item => item.isBestseller && item.name.toLowerCase().includes(lowercasedQuery));

  const filteredMenu = useMemo(() => {
    if (!searchQuery) {
      return menu;
    }
    return menu
      .map(category => {
        const filteredItems = category.items.filter(item =>
          item.name.toLowerCase().includes(lowercasedQuery)
        );
        return { ...category, items: filteredItems };
      })
      .filter(category => category.items.length > 0);
  }, [searchQuery, menu, lowercasedQuery]);

  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800">Today's Menu</h1>
        <p className="text-gray-500 mt-2 text-lg">Fresh, healthy, and made to order.</p>
      </div>

      <div className="relative mb-12 max-w-2xl mx-auto">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for a juice, shake, or coffee..."
          className="w-full px-5 py-3 pl-12 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-400 transition-shadow"
          aria-label="Search menu items"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 flex items-center pr-4"
            aria-label="Clear search"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500 hover:text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
      </div>

      {filteredBestsellers.length > 0 && (
         <div className="mb-12">
          <h2 className="text-3xl font-semibold text-gray-700 flex items-center gap-2 pb-2 mb-6">
            <span role="img" aria-label="star-icon">⭐</span>
            Bestsellers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBestsellers.map((item) => (
              <MenuItemCard 
                key={item.id} 
                item={item} 
                onSelect={() => setSelectedItem(item)}
              />
            ))}
          </div>
        </div>
      )}

      {filteredMenu.map((category: MenuCategory) => (
        <div key={category.id} className="mb-12">
          <h2 className="text-3xl font-semibold text-gray-700 border-b-2 border-orange-400 pb-2 mb-6 capitalize">
            {category.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.items.map((item) => (
              <MenuItemCard 
                key={item.id} 
                item={item} 
                onSelect={() => setSelectedItem(item)}
              />
            ))}
          </div>
        </div>
      ))}
      
      {filteredMenu.length === 0 && filteredBestsellers.length === 0 && searchQuery && (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
          <h3 className="text-xl font-semibold text-gray-700">No Results Found</h3>
          <p className="text-gray-500 mt-2">We couldn't find any items matching "{searchQuery}".</p>
        </div>
      )}

      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
};

export default MenuPage;