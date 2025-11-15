import React from 'react';
import { useShop } from '../../context/ShopContext';
import { OrderStatus } from '../../types';
import { Timestamp } from 'firebase/firestore';

const AdminDashboard: React.FC = () => {
  const { shopSettings, updateShopSettings, orders } = useShop();

  if (!shopSettings) {
    return null; // Or a loading spinner
  }

  const handleToggleShop = () => {
    updateShopSettings({ isOpen: !shopSettings.isOpen, backInMinutes: 0 });
  };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartTimestamp = Timestamp.fromDate(todayStart);

  const todaysOrders = orders.filter(o => {
    const createdAt = o.createdAt instanceof Timestamp ? o.createdAt : Timestamp.fromMillis(o.createdAt as number);
    return createdAt >= todayStartTimestamp;
  });
  
  const todaysRevenue = todaysOrders
    .filter(o => o.status === OrderStatus.Completed || o.status === OrderStatus.Ready)
    .reduce((sum, o) => sum + o.total, 0);

  const itemSales = todaysOrders
    .flatMap(o => o.items)
    .reduce((acc, item) => {
      acc[item.menuItem.name] = (acc[item.menuItem.name] || 0) + item.quantity;
      return acc;
    }, {} as Record<string, number>);

  const bestSellers = Object.entries(itemSales)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5);


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>

      {/* Shop Status Control */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="font-semibold text-lg mb-4">Shop Status</h3>
        <button
          onClick={handleToggleShop}
          className={`w-full py-4 text-xl font-bold rounded-lg transition-colors ${shopSettings.isOpen ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
          {shopSettings.isOpen ? 'ACCEPTING ORDERS' : 'SHOP IS CLOSED'}
        </button>
        {!shopSettings.isOpen && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700">Set "Back in" Time</label>
            <select
              value={shopSettings.backInMinutes}
              onChange={e => updateShopSettings({ backInMinutes: parseInt(e.target.value) })}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="0">Not set</option>
              <option value="15">15 mins</option>
              <option value="30">30 mins</option>
              <option value="45">45 mins</option>
              <option value="60">60 mins</option>
            </select>
          </div>
        )}
      </div>
      
      {/* Sales Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
           <h3 className="font-semibold text-lg mb-4">Today's Summary</h3>
           <div className="grid grid-cols-2 gap-4">
              <div>
                  <p className="text-4xl font-bold text-gray-800">{todaysOrders.length}</p>
                  <p className="text-gray-500">Total Orders</p>
              </div>
               <div>
                  <p className="text-4xl font-bold text-green-600">₹{todaysRevenue}</p>
                  <p className="text-gray-500">Revenue</p>
              </div>
           </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-lg mb-4">Today's Bestsellers</h3>
            {bestSellers.length > 0 ? (
                <ul className="space-y-2">
                    {bestSellers.map(([name, count]) => (
                        <li key={name} className="flex justify-between items-center text-sm">
                            <span className="text-gray-700">{name}</span>
                            <span className="font-bold bg-gray-200 text-gray-800 px-2 py-0.5 rounded-full">{count} sold</span>
                        </li>
                    ))}
                </ul>
            ) : <p className="text-sm text-gray-500">No orders yet today.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;