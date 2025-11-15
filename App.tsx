import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useShop } from './context/ShopContext';
import Spinner from './components/common/Spinner';

// Layouts
import StudentLayout from './components/student/StudentLayout';
import AdminLayout from './components/admin/AdminLayout';

// Pages
import MenuPage from './components/student/MenuPage';
import CheckoutPage from './components/student/CheckoutPage';
import OrderStatusPage from './components/student/OrderStatusPage';
import StudentLogin from './components/student/StudentLogin';
import MyOrdersPage from './components/student/MyOrdersPage';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminOrders from './components/admin/AdminOrders';
import AdminMenuEditor from './components/admin/AdminMenuEditor';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdminAuthenticated } = useShop();
  return isAdminAuthenticated ? <>{children}</> : <Navigate to="/admin" />;
};

const StudentRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentStudent } = useShop();
  return currentStudent ? <>{children}</> : <Navigate to="/login" />;
};


const App: React.FC = () => {
  const { isAdminAuthenticated, shopSettings } = useShop();

  // Show a loading spinner while the initial data is being fetched from Firebase
  if (shopSettings === null) {
    return <Spinner fullScreen />;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <HashRouter>
        <Routes>
          {/* Student Routes */}
          <Route path="/" element={<StudentLayout />}>
            <Route index element={<MenuPage />} />
            <Route path="checkout" element={<StudentRoute><CheckoutPage /></StudentRoute>} />
            <Route path="order/:orderId" element={<OrderStatusPage />} />
            <Route path="my-orders" element={<StudentRoute><MyOrdersPage /></StudentRoute>} />
          </Route>
          <Route path="/login" element={<StudentLogin />} />


          {/* Admin Routes */}
          <Route path="/admin" element={isAdminAuthenticated ? <Navigate to="/admin/dashboard" /> : <AdminLogin />} />
          <Route 
            path="/admin/dashboard" 
            element={<AdminRoute><AdminLayout><AdminDashboard /></AdminLayout></AdminRoute>} 
          />
          <Route 
            path="/admin/orders" 
            element={<AdminRoute><AdminLayout><AdminOrders /></AdminLayout></AdminRoute>} 
          />
           <Route 
            path="/admin/menu" 
            element={<AdminRoute><AdminLayout><AdminMenuEditor /></AdminLayout></AdminRoute>} 
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </div>
  );
};

export default App;