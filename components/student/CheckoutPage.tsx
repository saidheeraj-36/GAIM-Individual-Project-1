import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { useNavigate } from 'react-router-dom';
import { PaymentMethod, CartItem, DeliveryOption } from '../../types';

const CartItemRow: React.FC<{ item: CartItem }> = ({ item }) => {
    const { updateCartItemQuantity } = useShop();

    const customizations = [
        item.customizations.sugarLevel !== 'regular' && `${item.customizations.sugarLevel === 'none' ? 'No' : 'Less'} Sugar`,
        item.customizations.iceLevel !== 'regular' && `${item.customizations.iceLevel === 'none' ? 'No' : 'Less'} Ice`,
        item.customizations.notes
    ].filter(Boolean).join(', ');

    return (
        <div className="flex items-center py-4 border-b">
            <div className="flex-grow">
                <p className="font-semibold">{item.menuItem.name}</p>
                {customizations && <p className="text-sm text-gray-500 capitalize">{customizations}</p>}
            </div>
            <div className="flex items-center gap-2">
                <button onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-full bg-gray-200 text-gray-700">-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-full bg-gray-200 text-gray-700">+</button>
            </div>
            <div className="w-20 text-right font-semibold">
                ₹{item.menuItem.price * item.quantity}
            </div>
        </div>
    );
};

const CheckoutPage: React.FC = () => {
  const { cart, getCartTotal, addOrder, clearCart, currentStudent, shopSettings } = useShop();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>('pickup');
  const [roomNumber, setRoomNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.PayOnPickup);
  const [error, setError] = useState('');

  const cartTotal = getCartTotal();
  const isDelivery = deliveryOption === 'delivery';
  const deliveryFee = isDelivery ? shopSettings?.deliveryFee || 0 : 0;
  const totalWithFees = cartTotal + deliveryFee;
  const minDeliveryAmount = shopSettings?.minDeliveryAmount || 100;
  const isBelowMinDelivery = isDelivery && cartTotal < minDeliveryAmount;

  useEffect(() => {
    if (currentStudent) {
        setName(currentStudent.name);
        setPhone(currentStudent.phone);
    }
  }, [currentStudent]);

  const handlePlaceOrder = async () => {
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (isDelivery && !roomNumber.trim()) {
      setError('Please enter your room number for delivery.');
      return;
    }
    if (isBelowMinDelivery) {
        setError(`Minimum order amount for delivery is ₹${minDeliveryAmount}.`);
        return;
    }
    if (!currentStudent) {
        setError('Something went wrong, please try logging in again.');
        return;
    }
    setError('');
    try {
      const newOrder = await addOrder({
        studentId: currentStudent.id,
        customerName: name,
        customerPhone: phone,
        items: cart,
        total: totalWithFees,
        paymentMethod,
        deliveryOption,
        roomNumber: isDelivery ? roomNumber : undefined,
      });
      clearCart();
      navigate(`/order/${newOrder.id}`);
    } catch (e) {
      console.error("Failed to place order:", e);
      setError("Could not place your order. Please try again.");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="text-center p-8">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty!</h2>
        <p className="text-gray-600 mb-6">Looks like you haven't added anything yet.</p>
        <button onClick={() => navigate('/')} className="bg-orange-500 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-orange-600">
          Browse Menu
        </button>
      </div>
    );
  }
  
  if (!shopSettings) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Review Your Order</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
        <h2 className="text-xl font-semibold mb-2">Order Items</h2>
        <div>
            {cart.map(item => <CartItemRow key={item.id} item={item} />)}
        </div>
         <div className="space-y-2 mt-4 pt-4 border-t">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{cartTotal}</span>
            </div>
            {isDelivery && (
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>₹{deliveryFee}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-xl pt-2">
              <span>Total</span>
              <span>₹{totalWithFees}</span>
            </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Your Details</h2>
        {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4 font-medium">{error}</p>}
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name*</label>
            <input 
              type="text" 
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500" 
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number (for WhatsApp updates)</label>
            <input 
              type="tel" 
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500" 
              placeholder="e.g. 9876543210"
              readOnly={!!currentStudent} // Make phone number readonly if logged in, as it's the ID
              disabled={!!currentStudent}
            />
          </div>
        </div>
      </div>
      
       <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
          <h2 className="text-xl font-semibold mb-4">Delivery Option</h2>
          <div className="space-y-3">
              <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${deliveryOption === 'pickup' ? 'border-orange-500 ring-2 ring-orange-200' : 'border-gray-300'}`}>
                  <input type="radio" name="delivery" value="pickup" checked={deliveryOption === 'pickup'} onChange={() => setDeliveryOption('pickup')} className="h-5 w-5 text-orange-600 focus:ring-orange-500"/>
                  <span className="ml-3 text-gray-700 font-medium">Pickup at Store</span>
              </label>
              <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${deliveryOption === 'delivery' ? 'border-orange-500 ring-2 ring-orange-200' : 'border-gray-300'}`}>
                  <input type="radio" name="delivery" value="delivery" checked={deliveryOption === 'delivery'} onChange={() => setDeliveryOption('delivery')} className="h-5 w-5 text-orange-600 focus:ring-orange-500"/>
                  <span className="ml-3 text-gray-700 font-medium">Room Delivery</span>
              </label>
          </div>
          {isDelivery && (
              <div className="mt-4">
                  {isBelowMinDelivery && (
                    <div className="text-sm text-red-600 bg-red-100 p-3 rounded-md mb-4 font-semibold">
                      Your subtotal is ₹{cartTotal}. A minimum order of ₹{minDeliveryAmount} is required for delivery.
                    </div>
                  )}
                  <label htmlFor="roomNumber" className="block text-sm font-medium text-gray-700">Room Number*</label>
                  <input 
                      type="text" 
                      id="roomNumber"
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500" 
                      placeholder="e.g. A-101"
                  />
              </div>
          )}
      </div>

       <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
        <div className="space-y-3">
            <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${paymentMethod === PaymentMethod.PayOnPickup ? 'border-orange-500 ring-2 ring-orange-200' : 'border-gray-300'}`}>
                <input type="radio" name="payment" value={PaymentMethod.PayOnPickup} checked={paymentMethod === PaymentMethod.PayOnPickup} onChange={() => setPaymentMethod(PaymentMethod.PayOnPickup)} className="h-5 w-5 text-orange-600 focus:ring-orange-500"/>
                <span className="ml-3 text-gray-700 font-medium">Pay at Pickup / Delivery</span>
            </label>
             <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${paymentMethod === PaymentMethod.UPI ? 'border-orange-500 ring-2 ring-orange-200' : 'border-gray-300'}`}>
                <input type="radio" name="payment" value={PaymentMethod.UPI} checked={paymentMethod === PaymentMethod.UPI} onChange={() => setPaymentMethod(PaymentMethod.UPI)} className="h-5 w-5 text-orange-600 focus:ring-orange-500"/>
                <span className="ml-3 text-gray-700 font-medium">Pay Now with UPI</span>
            </label>
        </div>
      </div>

      <div className="mt-6">
        <button 
          onClick={handlePlaceOrder}
          disabled={isBelowMinDelivery}
          className="w-full bg-green-600 text-white font-bold py-4 px-4 rounded-lg shadow-md hover:bg-green-700 transition-colors text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {paymentMethod === PaymentMethod.UPI ? `Proceed to Pay ₹${totalWithFees}` : `Place Order (₹${totalWithFees})`}
        </button>
      </div>
       <button onClick={() => navigate('/')} className="mt-4 w-full text-center text-gray-600 hover:text-orange-500 font-medium">
          &larr; Add More Items
      </button>
    </div>
  );
};

export default CheckoutPage;