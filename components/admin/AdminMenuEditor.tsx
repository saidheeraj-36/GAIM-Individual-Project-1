import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { MenuItem, MenuCategory, NutritionInfo, NewBulkItem } from '../../types';
import getNutritionInfo from '../../services/geminiService';
import Spinner from '../common/Spinner';

const AddItemModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { menu, addMenuItem } = useShop();
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [prepTime, setPrepTime] = useState('');
    const [volume, setVolume] = useState('');
    const [categoryId, setCategoryId] = useState(menu[0]?.id || '');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [fetchedNutrition, setFetchedNutrition] = useState<NutritionInfo | null>(null);

    const handleFetchNutrition = async () => {
        if (!name) {
            setError('Please enter an item name first.');
            return;
        }
        setError('');
        setIsLoading(true);
        try {
            const nutritionInfo = await getNutritionInfo(name);
            setFetchedNutrition(nutritionInfo);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not fetch nutrition info.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !price || !categoryId || !prepTime) {
            setError('Please fill in all required fields.');
            return;
        }
        if (!fetchedNutrition) {
            setError('Please fetch nutrition information before adding the item.');
            return;
        }
        
        const newItem: Omit<MenuItem, 'id'> = {
            name,
            price: parseFloat(price),
            prepTime: parseInt(prepTime),
            volume,
            isAvailable: true,
            isBestseller: false,
            nutritionInfo: fetchedNutrition,
        };
        await addMenuItem(newItem, categoryId);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Add New Menu Item</h3>
                            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl">&times;</button>
                        </div>
                        {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
                        <div className="space-y-4">
                            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Item Name (e.g., 'Mint Lemonade')" className="w-full p-2 border rounded" required />
                            <div className="flex gap-4">
                                <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="Price (₹)" className="w-1/2 p-2 border rounded" required />
                                <input type="number" value={prepTime} onChange={e => setPrepTime(e.target.value)} placeholder="Prep time (mins)" className="w-1/2 p-2 border rounded" required />
                            </div>
                            <input type="text" value={volume} onChange={e => setVolume(e.target.value)} placeholder="Volume (e.g., '300ml')" className="w-full p-2 border rounded" />
                            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full p-2 border rounded" required>
                                <option value="" disabled>Select a Category</option>
                                {menu.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                            </select>

                            {fetchedNutrition && (
                                <div className="bg-green-50 p-3 rounded-lg border border-green-200 text-sm">
                                    <p className="font-semibold text-green-800">Fetched Nutrition:</p>
                                    <p>Calories: {fetchedNutrition.calories}, Sugar: {fetchedNutrition.sugar}, Protein: {fetchedNutrition.protein}</p>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex gap-3">
                         <button type="button" onClick={handleFetchNutrition} disabled={isLoading} className="w-full bg-blue-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-600 disabled:bg-blue-300 flex justify-center items-center">
                            {isLoading ? <Spinner /> : 'Fetch Nutrition Info'}
                        </button>
                        <button type="submit" disabled={!fetchedNutrition} className="w-full bg-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-orange-600 disabled:bg-orange-300 flex justify-center items-center">
                            Add Item
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AddBulkItemsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { addBulkMenuItems } = useShop();
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const lines = text.split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0) {
            setError('Please paste at least one item.');
            return;
        }

        const newItems: NewBulkItem[] = [];
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const parts = line.split(',').map(p => p.trim());
            if (parts.length < 4 || parts.length > 5) {
                setError(`Error on line ${i + 1}: Each line must have 4 or 5 parts (Name, Price, Prep Time, Category, Volume?).`);
                return;
            }

            const [name, priceStr, prepTimeStr, categoryName, volume] = parts;
            const price = parseFloat(priceStr);
            const prepTime = parseInt(prepTimeStr, 10);

            if (!name || isNaN(price) || isNaN(prepTime) || !categoryName) {
                setError(`Error on line ${i + 1}: Invalid format. Please check the price and prep time are numbers.`);
                return;
            }
            
            newItems.push({ name, price, prepTime, categoryName, volume });
        }

        setIsLoading(true);
        try {
            await addBulkMenuItems(newItems);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred while adding items.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Add Multiple Items from Text</h3>
                            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl">&times;</button>
                        </div>
                         <div className="bg-gray-100 p-3 rounded-md text-sm text-gray-700 mb-4">
                            <p className="font-semibold">How to use:</p>
                            <ol className="list-decimal list-inside text-xs mt-1 space-y-1">
                                <li>Prepare your list in a spreadsheet (Excel, Google Sheets) with columns: <br/><strong className="font-mono">Name, Price, Prep Time, Category, Volume (optional)</strong></li>
                                <li>Copy the rows from your sheet.</li>
                                <li>Paste directly into the text box below.</li>
                            </ol>
                            <p className="font-semibold mt-3">Example Template:</p>
                            <pre className="text-xs font-mono bg-gray-200 p-2 rounded mt-1">
{`Mint Lemonade,45,4,Fresh fruit juice,300ml
Chocolate Brownie Shake,70,8,Shake
Masala Fries,50,6,Snacks`}
                            </pre>
                            <p className="mt-2 text-xs text-gray-600">Note: If a category doesn't exist, it will be created automatically.</p>
                        </div>
                        {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
                        <textarea
                            value={text}
                            onChange={e => setText(e.target.value)}
                            placeholder="Paste your menu items here..."
                            className="w-full h-40 p-2 border rounded font-mono text-sm"
                            required
                        />
                    </div>
                    <div className="bg-gray-50 px-6 py-4 rounded-b-lg">
                        <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-green-300 flex justify-center items-center">
                            {isLoading ? <Spinner /> : `Process & Add ${text.split('\n').filter(Boolean).length} Items`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}


const MenuItemEditor: React.FC<{ item: MenuItem }> = ({ item }) => {
    const { updateItemPrice, toggleItemAvailability, updateItemPrepTime } = useShop();
    const [price, setPrice] = useState(item.price.toString());
    const [prepTime, setPrepTime] = useState(item.prepTime.toString());
    const [isSaving, setIsSaving] = useState(false);

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPrice(e.target.value);
    };

    const handlePriceBlur = async () => {
        const newPrice = parseFloat(price);
        if (!isNaN(newPrice) && newPrice !== item.price) {
            setIsSaving(true);
            await updateItemPrice(item.id, newPrice);
            setTimeout(() => setIsSaving(false), 1000); // Visual feedback
        } else {
            setPrice(item.price.toString());
        }
    };

    const handlePrepTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPrepTime(e.target.value);
    };

    const handlePrepTimeBlur = async () => {
        const newPrepTime = parseInt(prepTime, 10);
        if (!isNaN(newPrepTime) && newPrepTime !== item.prepTime) {
            setIsSaving(true);
            await updateItemPrepTime(item.id, newPrepTime);
            setTimeout(() => setIsSaving(false), 1000);
        } else {
            setPrepTime(item.prepTime.toString());
        }
    };
    
    return (
        <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
            <div className="flex-1 pr-2">
                <p className={`font-semibold text-gray-800 ${!item.isAvailable && 'line-through text-gray-400'}`}>{item.name}</p>
            </div>
            <div className="flex items-center space-x-2">
                <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                    <input 
                        type="number" 
                        value={price} 
                        onChange={handlePriceChange}
                        onBlur={handlePriceBlur}
                        className="w-20 pl-5 pr-2 py-1 border rounded-md" 
                    />
                </div>
                 <div className="relative">
                    <input 
                        type="number" 
                        value={prepTime} 
                        onChange={handlePrepTimeChange}
                        onBlur={handlePrepTimeBlur}
                        className="w-20 pr-8 pl-2 py-1 border rounded-md" 
                    />
                     <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs">min</span>
                </div>
                {isSaving && <span className="text-green-500 text-lg">✓</span>}
                <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={item.isAvailable} 
                        onChange={() => toggleItemAvailability(item.id)} 
                        className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-orange-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                </label>
            </div>
        </div>
    );
};

const CategoryEditor: React.FC<{ category: MenuCategory }> = ({ category }) => {
    const { toggleCategoryAvailability } = useShop();
    const isCategoryAvailable = category.items.some(item => item.isAvailable);
    
    const handleToggleCategory = () => {
        toggleCategoryAvailability(category.id, !isCategoryAvailable);
    }
    
    return (
        <div className="bg-gray-50 p-4 rounded-xl">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold capitalize text-gray-700">{category.name}</h3>
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-600">All {isCategoryAvailable ? 'On' : 'Off'}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={isCategoryAvailable} 
                            onChange={handleToggleCategory}
                            className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-500 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                </div>
             </div>
             <div className="space-y-2">
                {category.items.map(item => (
                  <MenuItemEditor key={item.id} item={item} />
                ))}
            </div>
        </div>
    )
}

const AdminMenuEditor: React.FC = () => {
  const { menu, shopSettings, updateShopSettings } = useShop();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkAddModalOpen, setIsBulkAddModalOpen] = useState(false);

  if (!shopSettings) {
    return null; // Or a loading spinner
  }

  return (
    <div className="relative pb-32">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Menu Editor</h2>
        
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h3 className="font-semibold text-lg mb-4">Fee & Delivery Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Surge Time (when busy)</label>
                    <select
                        value={shopSettings.surgeTime}
                        onChange={e => updateShopSettings({ surgeTime: parseInt(e.target.value) })}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500"
                    >
                        <option value="0">+0 mins (Normal)</option>
                        <option value="5">+5 mins</option>
                        <option value="10">+10 mins</option>
                        <option value="15">+15 mins (Very Busy)</option>
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Room Delivery Fee (₹)</label>
                    <input 
                        type="number"
                        value={shopSettings.deliveryFee}
                        onChange={e => updateShopSettings({ deliveryFee: parseInt(e.target.value) || 0 })}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Minimum Order for Delivery (₹)</label>
                    <input 
                        type="number"
                        value={shopSettings.minDeliveryAmount}
                        onChange={e => updateShopSettings({ minDeliveryAmount: parseInt(e.target.value) || 0 })}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500"
                    />
                </div>
            </div>
        </div>

      <div className="space-y-6">
        {menu.map(category => (
          <CategoryEditor key={category.id} category={category} />
        ))}
      </div>
       <div className="fixed bottom-20 right-4 flex flex-col items-center gap-3">
            <button 
                onClick={() => setIsBulkAddModalOpen(true)}
                className="bg-green-600 text-white rounded-full p-3 flex items-center justify-center shadow-lg hover:bg-green-700 transition-colors"
                aria-label="Add new items from text"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </button>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-orange-500 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg text-3xl hover:bg-orange-600 transition-colors"
                aria-label="Add new item"
            >
                +
            </button>
       </div>

       {isModalOpen && <AddItemModal onClose={() => setIsModalOpen(false)} />}
       {isBulkAddModalOpen && <AddBulkItemsModal onClose={() => setIsBulkAddModalOpen(false)} />}
    </div>
  );
};

export default AdminMenuEditor;