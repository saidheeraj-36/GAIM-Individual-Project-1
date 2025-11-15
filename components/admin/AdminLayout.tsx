
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { logoutAdmin } = useShop();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutAdmin();
        navigate('/admin');
    }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <h1 className="text-xl font-bold text-gray-800">Vendor Dashboard</h1>
            <button onClick={handleLogout} className="text-sm bg-red-500 text-white py-1 px-3 rounded hover:bg-red-600">Logout</button>
        </div>
      </header>
      <main className="container mx-auto p-4 pb-24">
        {children}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-t-lg border-t z-40">
        <div className="flex justify-around">
            <NavLink to="/admin/dashboard" className={({isActive}) => `flex-1 text-center py-3 ${isActive ? 'text-orange-500 border-t-2 border-orange-500' : 'text-gray-500'}`}>Dashboard</NavLink>
            <NavLink to="/admin/orders" className={({isActive}) => `flex-1 text-center py-3 ${isActive ? 'text-orange-500 border-t-2 border-orange-500' : 'text-gray-500'}`}>Orders</NavLink>
            <NavLink to="/admin/menu" className={({isActive}) => `flex-1 text-center py-3 ${isActive ? 'text-orange-500 border-t-2 border-orange-500' : 'text-gray-500'}`}>Menu</NavLink>
        </div>
      </nav>
    </div>
  );
};

export default AdminLayout;
