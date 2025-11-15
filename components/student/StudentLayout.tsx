

import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../common/Header';
import Cart from './Cart';
import Chatbot from './Chatbot';

const StudentLayout: React.FC = () => {
  const location = useLocation();
  const showFloatingElements = !location.pathname.startsWith('/checkout') && !location.pathname.startsWith('/order');

  return (
    <div className="relative">
      <Header />
      <main className="container mx-auto p-4 pb-24">
        <Outlet />
      </main>
      {showFloatingElements && (
        <>
          <Cart />
          <Chatbot />
        </>
      )}
    </div>
  );
};

export default StudentLayout;