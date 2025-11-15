
import React from 'react';
import { useShop } from '../../context/ShopContext';
import { useNavigate } from 'react-router-dom';

const Cart: React.FC = () => {
  const { cart, getCartTotal } = useShop();
  const navigate = useNavigate();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (cart.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl z-40">
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="font-semibold text-gray-800">{totalItems} Item{totalItems > 1 ? 's' : ''}</p>
            <p className="font-bold text-xl text-green-600">₹{getCartTotal()}</p>
          </div>
          <button 
            onClick={() => navigate('/checkout')}
            className="bg-orange-500 text-white font-bold py-3 px-8 rounded-lg shadow-md hover:bg-orange-600 transition-colors"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
