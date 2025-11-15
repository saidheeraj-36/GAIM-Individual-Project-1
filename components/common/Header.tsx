import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';

const Header: React.FC = () => {
  const { currentStudent, logoutStudent } = useShop();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logoutStudent();
    navigate('/');
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3">
          <span role="img" aria-label="juice-icon" className="text-3xl md:text-4xl">🍹</span>
          <div>
            <h1 className="text-lg md:text-2xl font-bold text-orange-500 leading-tight">Shivam Bhai Juice Shop</h1>
            <p className="text-xs md:text-sm text-gray-500 font-medium flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
                9555363184
            </p>
          </div>
        </Link>
        <nav className="flex items-center gap-2 md:gap-4">
          {currentStudent ? (
            <>
              <span className="text-sm text-gray-700 hidden md:block">Hi, {currentStudent.name.split(' ')[0]}</span>
              <Link to="/my-orders" className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors">
                My Orders
              </Link>
              <button onClick={handleLogout} className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors py-1 px-3 rounded-full hover:bg-orange-50">
                Student Login
              </Link>
              <Link to="/admin" className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors py-1 px-3 rounded-full hover:bg-orange-50">
                Vendor Login
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;