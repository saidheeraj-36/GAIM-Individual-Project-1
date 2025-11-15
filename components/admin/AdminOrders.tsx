import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { Order, OrderStatus, PaymentMethod, PaymentStatus } from '../../types';
import { Timestamp } from 'firebase/firestore';

const getTimestampInMillis = (ts: Timestamp | number) => {
    return ts instanceof Timestamp ? ts.toMillis() : ts;
}

const useTimeAgo = (timestamp: number) => {
    const [timeAgo, setTimeAgo] = useState('');

    useEffect(() => {
        const update = () => {
            const seconds = Math.floor((Date.now() - timestamp) / 1000);
            const minutes = Math.floor(seconds / 60);
            if(minutes < 1) setTimeAgo('Just now');
            else if (minutes < 60) setTimeAgo(`${minutes}m ago`);
            else setTimeAgo(`${Math.floor(minutes/60)}h ago`)
        }
        if (timestamp > 0) {
            update();
            const interval = setInterval(update, 30000); // update every 30 seconds
            return () => clearInterval(interval);
        }
    }, [timestamp]);

    return timeAgo;
}

const useTimeRemaining = (timestamp: number) => {
    const [remaining, setRemaining] = useState('');

    useEffect(() => {
        const update = () => {
            const now = Date.now();
            const diffMinutes = Math.round((timestamp - now) / (1000 * 60));

            if (diffMinutes <= 0) {
                setRemaining('now');
            } else if (diffMinutes === 1) {
                setRemaining('in 1 min');
            } else {
                setRemaining(`in ~${diffMinutes} mins`);
            }
        };

        if (timestamp > 0) {
            update();
            const interval = setInterval(update, 15000); // update every 15 seconds
            return () => clearInterval(interval);
        }
    }, [timestamp]);

    return remaining;
};


const OrderCard: React.FC<{ order: Order }> = ({ order }) => {
  const { updateOrderStatus, updatePaymentStatus, updateOrderReadyTime } = useShop();
  const createdAt = getTimestampInMillis(order.createdAt);
  const estimatedReadyTime = getTimestampInMillis(order.estimatedReadyTime);
  const timeAgo = useTimeAgo(createdAt);
  const timeRemaining = useTimeRemaining(estimatedReadyTime);
  const [newTime, setNewTime] = useState('10');

  const handleTimeUpdate = () => {
    updateOrderReadyTime(order.id, parseInt(newTime, 10));
  };

  const getWhatsAppReadyLink = () => {
    const message = `Hi ${order.customerName}, your order #${order.id.slice(-5)} is ready for pickup at Shivam Bhai Juice Shop! Your total is ₹${order.total}.`;
    const phone = order.customerPhone.replace(/[^0-9]/g, '');
    if(!phone) return '#';
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  const statusColors = {
      [OrderStatus.Placed]: 'border-yellow-400',
      [OrderStatus.InProgress]: 'border-blue-400',
      [OrderStatus.Ready]: 'border-green-400',
      [OrderStatus.Completed]: 'border-gray-300 opacity-70',
      [OrderStatus.Declined]: 'border-red-400 opacity-70',
      [OrderStatus.Cancelled]: 'border-gray-300 opacity-70',
  }
  
  const renderPaymentStatus = () => {
    if (order.paymentMethod !== PaymentMethod.UPI) return null;

    switch (order.paymentStatus) {
        case PaymentStatus.Paid:
            return <div className="text-sm font-bold my-2 p-1 text-center rounded bg-green-100 text-green-800">UPI Payment: Paid</div>;
        case PaymentStatus.Pending:
            return <div className="text-sm font-bold my-2 p-1 text-center rounded bg-gray-100 text-gray-800">UPI Payment: Pending</div>;
        case PaymentStatus.Verifying:
            return <div className="text-sm font-bold my-2 p-2 text-center rounded bg-orange-100 text-orange-800 animate-pulse">ACTION: Confirm Payment</div>;
        default:
            return null;
    }
  };

  return (
    <div className={`bg-white p-4 rounded-lg shadow-md border-l-4 ${statusColors[order.status]}`}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-bold text-lg">Order #{order.id.slice(-5)}</h4>
          <p className="text-sm text-gray-500">{order.customerName} {order.customerPhone && `(${order.customerPhone})`}</p>
        </div>
        <span className="text-sm font-semibold text-gray-600">{timeAgo}</span>
      </div>

       <div className="my-2 p-2 bg-gray-100 rounded-md text-center text-sm font-semibold">
        {order.deliveryOption === 'delivery' ? (
          <span className="flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
            Delivery to: Room #{order.roomNumber}
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>
            Pickup Order
          </span>
        )}
      </div>
      
      {renderPaymentStatus()}

      <div className="my-3 border-t pt-2">
        {order.items.map(item => (
          <p key={item.id} className="text-sm text-gray-600">{item.menuItem.name} x {item.quantity}</p>
        ))}
      </div>
      
      <div className="border-t pt-3 mt-3 space-y-2">
        <div className="flex justify-between items-center text-sm">
            <span className="font-semibold text-gray-700">Est. Ready:</span>
            <span className="font-bold text-orange-600 text-base flex flex-col items-end">
                {new Date(estimatedReadyTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                <span className="text-xs font-medium text-gray-500">({timeRemaining})</span>
            </span>
        </div>
        {(order.status === OrderStatus.Placed || order.status === OrderStatus.InProgress) && (
            <div className="flex gap-2 items-center">
                <select
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="flex-grow p-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    aria-label="Set new ready time"
                >
                    <option value="5">In 5 mins</option>
                    <option value="10">In 10 mins</option>
                    <option value="15">In 15 mins</option>
                    <option value="20">In 20 mins</option>
                    <option value="25">In 25 mins</option>
                    <option value="30">In 30 mins</option>
                </select>
                <button
                    onClick={handleTimeUpdate}
                    className="bg-gray-700 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
                >
                    Update
                </button>
            </div>
        )}
      </div>

      <div className="font-bold text-right text-xl text-green-600 mt-4">Total: ₹{order.total}</div>
      
       {(order.paymentStatus === PaymentStatus.Pending || order.paymentStatus === PaymentStatus.Verifying) && (
         <button onClick={() => updatePaymentStatus(order.id, PaymentStatus.Paid)} className="w-full mt-2 bg-green-500 text-white py-2 rounded-lg text-sm font-semibold">Mark as Paid</button>
      )}

      <div className="flex space-x-2 mt-4">
        {order.status === OrderStatus.Placed && (
          <button onClick={() => updateOrderStatus(order.id, OrderStatus.InProgress)} className="flex-1 bg-blue-500 text-white py-2 rounded-lg text-sm font-semibold">Accept</button>
        )}
        {order.status === OrderStatus.InProgress && (
           <a href={getWhatsAppReadyLink()} onClick={() => updateOrderStatus(order.id, OrderStatus.Ready)} className="flex-1 bg-green-500 text-white py-2 rounded-lg text-sm font-semibold text-center">
                Ready & Notify
            </a>
        )}
        {(order.status === OrderStatus.Placed || order.status === OrderStatus.InProgress) && (
            <button onClick={() => updateOrderStatus(order.id, OrderStatus.Declined)} className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-semibold">Decline</button>
        )}
        {order.status === OrderStatus.Ready && (
            <button onClick={() => updateOrderStatus(order.id, OrderStatus.Completed)} className="flex-1 bg-gray-700 text-white py-2 rounded-lg text-sm font-semibold">Mark Completed</button>
        )}
      </div>
    </div>
  );
};

const AdminOrders: React.FC = () => {
  const { orders } = useShop();

  const activeOrders = orders
    .filter(o => o.status === OrderStatus.Placed || o.status === OrderStatus.InProgress);

  const readyOrders = orders.filter(o => o.status === OrderStatus.Ready);
  const pastOrders = orders.filter(o => o.status === OrderStatus.Completed || o.status === OrderStatus.Declined || o.status === OrderStatus.Cancelled);
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Active Orders ({activeOrders.length})</h2>
        {activeOrders.length > 0 ? (
          <div className="space-y-4">
            {activeOrders.map(order => <OrderCard key={order.id} order={order} />)}
          </div>
        ) : <p className="text-gray-500 p-4 bg-white rounded-lg shadow-sm">No new orders at the moment.</p>}
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Ready for Pickup ({readyOrders.length})</h2>
         {readyOrders.length > 0 ? (
          <div className="space-y-4">
            {readyOrders.map(order => <OrderCard key={order.id} order={order} />)}
          </div>
        ) : <p className="text-gray-500 p-4 bg-white rounded-lg shadow-sm">No orders are ready for pickup.</p>}
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Completed & Past Orders</h2>
        <div className="space-y-4">
          {pastOrders.length > 0 ? pastOrders.slice(0, 10).map(order => (
             <OrderCard key={order.id} order={order} />
          )) : <p className="text-gray-500 p-4 bg-white rounded-lg shadow-sm">No past orders to show.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;