import React, { useEffect, useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Order, OrderStatus } from '../../types';
import { useNavigate } from 'react-router-dom';
import { Timestamp } from 'firebase/firestore';

const getTimestampInMillis = (ts: Timestamp | number) => {
    return ts instanceof Timestamp ? ts.toMillis() : ts;
}

const useTimeRemaining = (timestamp: number) => {
    const [remaining, setRemaining] = useState('');

    useEffect(() => {
        const update = () => {
            const now = Date.now();
            const diffMinutes = Math.round((timestamp - now) / (1000 * 60));

            if (diffMinutes <= 0) {
                setRemaining('Ready now');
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


const OrderSummaryCard: React.FC<{ order: Order }> = ({ order }) => {
    const navigate = useNavigate();
    const estimatedReadyTime = getTimestampInMillis(order.estimatedReadyTime);
    const createdAt = getTimestampInMillis(order.createdAt);
    const timeRemaining = useTimeRemaining(estimatedReadyTime);
    const isActive = order.status === OrderStatus.Placed || order.status === OrderStatus.InProgress || order.status === OrderStatus.Ready;
    
    const getStatusColor = (status: OrderStatus) => {
        switch(status) {
            case OrderStatus.Placed: return 'text-yellow-600 bg-yellow-100';
            case OrderStatus.InProgress: return 'text-blue-600 bg-blue-100';
            case OrderStatus.Ready: return 'text-green-600 bg-green-100';
            case OrderStatus.Completed: return 'text-gray-600 bg-gray-100';
            case OrderStatus.Declined: return 'text-red-600 bg-red-100';
            case OrderStatus.Cancelled: return 'text-gray-600 bg-gray-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    }

    return (
        <div 
            onClick={() => navigate(`/order/${order.id}`)}
            className="bg-white p-4 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
        >
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-bold text-gray-800">Order #{order.id.slice(-5)}</p>
                    <p className="text-sm text-gray-500">{new Date(createdAt).toLocaleString()}</p>
                </div>
                <div className={`text-xs font-bold px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                    {order.status}
                </div>
            </div>
            <div className="mt-3 border-t pt-2">
                <p className="text-sm text-gray-600 truncate">
                    {order.items.map(i => `${i.menuItem.name} (x${i.quantity})`).join(', ')}
                </p>
                <div className="flex justify-between items-center mt-2">
                    {isActive ? (
                        <p className="text-sm font-semibold text-orange-600">{timeRemaining}</p>
                    ) : <div />}
                    <p className="text-right font-bold text-lg text-green-600">
                        ₹{order.total}
                    </p>
                </div>
            </div>
        </div>
    )
}

const MyOrdersPage: React.FC = () => {
    const { getStudentOrders } = useShop();
    const navigate = useNavigate();
    const orders = getStudentOrders();

    const activeOrders = orders.filter(o => o.status === OrderStatus.Placed || o.status === OrderStatus.InProgress || o.status === OrderStatus.Ready);
    const pastOrders = orders.filter(o => o.status === OrderStatus.Completed || o.status === OrderStatus.Declined || o.status === OrderStatus.Cancelled);
    
    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">My Orders</h1>
            
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Active Orders</h2>
                    {activeOrders.length > 0 ? (
                        <div className="space-y-4">
                            {activeOrders.map(order => <OrderSummaryCard key={order.id} order={order} />)}
                        </div>
                    ) : (
                        <p className="text-gray-500 p-4 bg-white rounded-lg shadow-sm">You have no active orders.</p>
                    )}
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Past Orders</h2>
                    {pastOrders.length > 0 ? (
                        <div className="space-y-4">
                            {pastOrders.map(order => <OrderSummaryCard key={order.id} order={order} />)}
                        </div>
                    ) : (
                        <p className="text-gray-500 p-4 bg-white rounded-lg shadow-sm">No past orders to show.</p>
                    )}
                </div>
            </div>

            <div className="mt-8 text-center">
                <button onClick={() => navigate('/')} className="bg-orange-500 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-orange-600">
                    Place a New Order
                </button>
            </div>
        </div>
    );
};

export default MyOrdersPage;