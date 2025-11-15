import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import { Order, OrderStatus, PaymentMethod, PaymentStatus } from '../../types';
import { UPI_ID, UPI_NAME } from '../../constants';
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
            const interval = setInterval(update, 15000);
            return () => clearInterval(interval);
        }
    }, [timestamp]);

    return remaining;
};


const OrderStatusPage: React.FC = () => {
  const { orderId } = useParams();
  const { orders, cancelOrder, confirmPaymentSent } = useShop();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [canCancel, setCanCancel] = useState(false);

  useEffect(() => {
    const foundOrder = orders.find(o => o.id === orderId);
    if (foundOrder) {
      setOrder(foundOrder);
      const createdAt = getTimestampInMillis(foundOrder.createdAt);
      const isCancellable = Date.now() - createdAt < 2 * 60 * 1000 && foundOrder.status === OrderStatus.Placed;
      setCanCancel(isCancellable);
    }
  }, [orderId, orders]);
  
  useEffect(() => {
    if (!order) return;
    
    // This timeout is specifically to remove the cancel button after 2 mins
    const createdAt = getTimestampInMillis(order.createdAt);
    const cancelTimeoutDuration = (createdAt + 2 * 60 * 1000) - Date.now();

    if (cancelTimeoutDuration > 0) {
        const cancelTimeout = setTimeout(() => {
            setCanCancel(false);
        }, cancelTimeoutDuration);
        return () => clearTimeout(cancelTimeout);
    } else {
        setCanCancel(false);
    }

  }, [order]);

  const estimatedReadyTime = order ? getTimestampInMillis(order.estimatedReadyTime) : 0;
  const timeRemaining = useTimeRemaining(estimatedReadyTime);

  const handleCancel = () => {
    if(order && window.confirm("Are you sure you want to cancel this order?")) {
        cancelOrder(order.id);
    }
  }

  const handleConfirmPayment = () => {
    if (order) {
        confirmPaymentSent(order.id);
    }
  };


  if (!order) {
    return <div className="text-center p-8">Loading order details...</div>;
  }
  
  const statusSteps = [
    OrderStatus.Placed,
    OrderStatus.InProgress,
    OrderStatus.Ready,
  ];
  const currentStepIndex = order.status === OrderStatus.Completed ? statusSteps.length : statusSteps.indexOf(order.status);
  
  const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${order.total}&tn=Order%20for%20Shivam%20Bhai%20Juice%20Shop`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
  
  const MainHeader = () => {
    switch (order.status) {
        case OrderStatus.Completed:
            return <h1 className="text-3xl font-bold text-green-600 mb-2">Order Completed!</h1>;
        case OrderStatus.Cancelled:
            return <h1 className="text-3xl font-bold text-gray-700 mb-2">Order Cancelled</h1>;
        case OrderStatus.Declined:
            return <h1 className="text-3xl font-bold text-red-600 mb-2">Order Declined</h1>;
        default:
            return <h1 className="text-3xl font-bold text-orange-500 mb-2">Order Confirmed!</h1>;
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-6 md:p-8 rounded-lg shadow-lg text-center">
        
        <MainHeader />

        <p className="text-gray-600 mb-1">Order ID: #{order.id.slice(-5)}</p>
        
        {order.status !== OrderStatus.Cancelled && order.status !== OrderStatus.Declined && order.status !== OrderStatus.Completed && (
            <p className="text-gray-600 mb-6">
                Estimated ready: 
                <span className="font-semibold text-orange-600 ml-1">
                    {timeRemaining}
                </span> 
                <span className="text-sm text-gray-500 ml-1">
                    ({new Date(estimatedReadyTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                </span>
            </p>
        )}


        {/* Status Tracker */}
        {order.status !== OrderStatus.Cancelled && order.status !== OrderStatus.Declined && (
            <div className="w-full my-8">
                <div className="flex justify-between items-center relative">
                    {statusSteps.map((step, index) => (
                        <div key={step} className="flex-1 flex flex-col items-center z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${index <= currentStepIndex ? 'bg-orange-500 text-white border-orange-500' : 'bg-gray-200 text-gray-500 border-gray-300'}`}>
                            {index < currentStepIndex ? '✓' : index + 1}
                            </div>
                            <p className={`mt-2 text-xs md:text-sm font-semibold ${index <= currentStepIndex ? 'text-orange-600' : 'text-gray-500'}`}>{step}</p>
                        </div>
                    ))}
                    <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 w-full">
                        <div className="h-1 bg-orange-500 transition-all duration-500" style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}></div>
                    </div>
                </div>
            </div>
        )}

        {order.status === OrderStatus.Declined && (
            <p className="text-red-600 bg-red-100 p-3 rounded-md font-semibold my-6">Unfortunately, this order was declined by the vendor.</p>
        )}
        {order.status === OrderStatus.Cancelled && (
            <p className="text-gray-600 bg-gray-100 p-3 rounded-md font-semibold my-6">This order was successfully cancelled.</p>
        )}
        
        {/* Payment Section */}
        {order.paymentMethod === PaymentMethod.UPI && order.paymentStatus === PaymentStatus.Pending && (
            <div className="bg-blue-50 border-t-4 border-blue-500 rounded-b text-blue-900 px-4 py-3 shadow-md my-6" role="alert">
                <div className="flex">
                    <div className="py-1"><svg className="fill-current h-6 w-6 text-blue-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 17.07A10 10 0 1 1 17.07 2.93 10 10 0 0 1 2.93 17.07zm12.73-1.41A8 8 0 1 0 4.34 4.34a8 8 0 0 0 11.32 11.32zM9 11V9h2v6H9v-4zm0-6h2v2H9V5z"/></svg></div>
                    <div>
                        <p className="font-bold">Action Required: Complete Your Payment</p>
                        <p className="text-sm">Scan the QR code or use the button below to pay ₹{order.total}.</p>
                        <div className="flex justify-center my-4">
                            <img src={qrCodeUrl} alt="UPI QR Code" />
                        </div>
                        <a href={upiLink} className="inline-block bg-blue-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-600">
                            Pay ₹{order.total} Now
                        </a>
                        <button onClick={handleConfirmPayment} className="w-full mt-4 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                            I Have Completed the Payment
                        </button>
                    </div>
                </div>
            </div>
        )}

        {order.paymentMethod === PaymentMethod.UPI && order.paymentStatus === PaymentStatus.Verifying && (
            <div className="bg-yellow-50 border-t-4 border-yellow-500 rounded-b text-yellow-900 px-4 py-3 shadow-md my-6" role="alert">
                <div className="flex">
                    <div className="py-1"><svg className="fill-current h-6 w-6 text-yellow-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 17.07A10 10 0 1 1 17.07 2.93 10 10 0 0 1 2.93 17.07zm12.73-1.41A8 8 0 1 0 4.34 4.34a8 8 0 0 0 11.32 11.32zM9 11V9h2v6H9v-4zm0-6h2v2H9V5z"/></svg></div>
                    <div>
                        <p className="font-bold">Awaiting Payment Confirmation</p>
                        <p className="text-sm">We've notified the shop. They will verify your payment and start preparing your order shortly.</p>
                    </div>
                </div>
            </div>
        )}
        
        <div className="mt-8 border-t pt-6">
            <h3 className="text-lg font-semibold mb-2">Order Summary for {order.customerName}</h3>
            {order.items.map(item => (
                <div key={item.id} className="text-left text-sm text-gray-600 flex justify-between py-1">
                    <span>{item.menuItem.name} x{item.quantity}</span>
                    <span>₹{item.menuItem.price * item.quantity}</span>
                </div>
            ))}
            <div className="text-left font-bold text-lg flex justify-between mt-2 pt-2 border-t">
                <span>Total</span>
                <span>₹{order.total}</span>
            </div>
        </div>
        
        <div className="mt-8 space-y-3">
             {canCancel && (
                 <button onClick={handleCancel} className="block w-full bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition-colors">
                    Cancel Order
                </button>
            )}
            <button onClick={() => navigate('/')} className="block w-full bg-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors">
                Place Another Order
            </button>
        </div>

      </div>
    </div>
  );
};

export default OrderStatusPage;