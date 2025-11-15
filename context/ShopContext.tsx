import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { db } from '../firebaseConfig';
import { collection, doc, onSnapshot, updateDoc, getDoc, setDoc, addDoc, serverTimestamp, Timestamp, writeBatch, getDocs, query } from 'firebase/firestore';
import { MenuCategory, MenuItem, Order, OrderStatus, ShopSettings, CartItem, NutritionInfo, PaymentMethod, PaymentStatus, Student, NewBulkItem, ShopContextType } from '../types';
import { INITIAL_MENU, ADMIN_PIN } from '../constants';
import getNutritionInfo from '../services/geminiService';

const ShopContext = createContext<ShopContextType | undefined>(undefined);

// Helper to convert Firestore Timestamps to numbers
const convertTimestamps = (order: Order): Order => ({
  ...order,
  createdAt: order.createdAt instanceof Timestamp ? order.createdAt.toMillis() : order.createdAt,
  estimatedReadyTime: order.estimatedReadyTime instanceof Timestamp ? order.estimatedReadyTime.toMillis() : order.estimatedReadyTime,
});


export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [shopSettings, setShopSettings] = useState<ShopSettings | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
     return sessionStorage.getItem('isAdminAuthenticated') === 'true';
  });
  const [currentStudent, setCurrentStudent] = useState<Student | null>(() => {
    const savedStudent = sessionStorage.getItem('currentStudent');
    return savedStudent ? JSON.parse(savedStudent) : null;
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize and seed database if necessary
  useEffect(() => {
    const checkAndSeedData = async () => {
      const menuCollectionRef = collection(db, 'menu');
      const menuSnapshot = await getDocs(menuCollectionRef);
      if (menuSnapshot.empty) {
        console.log("Menu is empty. Seeding initial data...");
        const batch = writeBatch(db);
        INITIAL_MENU.forEach(category => {
          const categoryDocRef = doc(db, 'menu', category.id);
          batch.set(categoryDocRef, { name: category.name, items: category.items });
        });
        await batch.commit();
        console.log("Initial menu seeded successfully.");
      }
      
      const settingsDocRef = doc(db, 'settings', 'shop');
      const settingsSnap = await getDoc(settingsDocRef);
      if (!settingsSnap.exists()) {
        console.log("Shop settings not found. Creating default settings...");
        await setDoc(settingsDocRef, {
            isOpen: true,
            backInMinutes: 0,
            surgeTime: 0,
            deliveryFee: 10,
            minDeliveryAmount: 100,
        });
        console.log("Default settings created.");
      }
    };
    checkAndSeedData();
  }, []);

  // Set up Firestore listeners
  useEffect(() => {
    const unsubscribeMenu = onSnapshot(collection(db, 'menu'), (snapshot) => {
        const menuData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuCategory));
        setMenu(menuData);
    });

    const unsubscribeOrders = onSnapshot(query(collection(db, "orders")), (snapshot) => {
        const ordersData = snapshot.docs.map(doc => convertTimestamps({ id: doc.id, ...doc.data() } as Order)).sort((a,b) => (b.createdAt as number) - (a.createdAt as number));
        setOrders(ordersData);
    });

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'shop'), (doc) => {
        if (doc.exists()) {
            setShopSettings(doc.data() as ShopSettings);
        }
    });

    return () => {
        unsubscribeMenu();
        unsubscribeOrders();
        unsubscribeSettings();
    };
  }, []);
  
  // Audio notification for new orders
  useEffect(() => {
    if (typeof window !== 'undefined' && !audioRef.current) {
        audioRef.current = new Audio('data:audio/mpeg;base64,SUQzBAAAAAABEVRYWFgAAAAtAAADY29tbWVudABCaWcgRmF0IFdhdmVzICh3d3cuYmlnZmF0d2F2ZXMuY29tKSBEb3dubG9hZCBzb3VuZHMgb25saW5lIGF0IHd3dy5zb3VuZHJhbmdlci5jb20ALVRTT0EAAAAWAAADY29tbWVudABCaWcgRmF0IFdhdmVzICh3d3cuYmlnZmF0d2F2ZXMuY29tKSBEb3dubG9hZCBzb3VuZHMgb25saW5lIGF0IHd3dy5zb3VuZHJhbmdlci5jb20At4k4EAAAAAAAEZAAAAAG8AAAABRoW1wBwLoA/+9DEQAwkKAAAAAAD/+9DEQASTiVAAAAAANZ5wMAAAAAA/+9DEYA313EAAAAAANZ5wMAAAAAA/+9DEYBWK7AAAAAAANZ5wMAAAAAA/+9DEYBQVrsAAAAAANZ5wMAAAAAA/+9DEYBX/7QAAAAAANZ5wMAAAAAA/+9DEYBJmrsAAAAAANZ5wMAAAAAA/+9DEYBlnbEAAAAAANZ5wMAAAAAA/+9DEYBzvrQAAAAAANZ5wMAAAAAA/+9DEYB3EbgAAAAAANZ5wMAAAAAA/+9DEYCDVrkAAAAAANZ5wMAAAAAA/+9DEYCN/7gAAAAAANZ5wMAAAAAA/+9DEYCT/rkAAAAAANZ5wMAAAAAA/+9DEYCbvrkAAAAAANZ5wMAAAAAA/+9DEYCn/7gAAAAAANZ5wMAAAAAA/+9DEYCsm7gAAAAAANZ5wMAAAAAA/+9DEYC0EbYAAAAAANZ5wMAAAAAA/+9DEYC7A7gAAAAAANZ5wMAAAAAA/+9DEYDDvbYAAAAAANZ5wMAAAAAA/+9DEYDK/7gAAAAAANZ5wMAAAAAA/+9DEYDS/7gAAAAAANZ5wMAAAAAA/+9DEYDb/7YAAAAAANZ5wMAAAAAA/+9DEYDj/7YAAAAA ANZ5wMAAAAAA/+9DEYDsA7gAAAAA ANZ5wMAAAAAA/+9DEYD3ubYAAAAA ANZ5wMAAAAAA/+9DEYEB/7YAAAAA ANZ5wMAAAAAA/+9DEYEPA7gAAAAA ANZ5wMAAAAAA/+9DEYEW/7YAAAAA ANZ5wMAAAAAA/+9DEYEf/7YAAAAA ANZ5wMAAAAAA/+9DEYEnA7gAAAAA ANZ5wMAAAAAA/+9DEYEv/7YAAAAA ANZ5wMAAAAAA/+9DEYE5A7gAAAAA ANZ5wMAAAAAA/+9DEYFAfbYAAAAA ANZ5wMAAAAAA/+9DEYFL/7YAAAAA ANZ5wMAAAAAA/+9DEYFU/7YAAAAA ANZ5wMAAAAAA/+9DEYFe/7YAAAAA ANZ5wMAAAAAA/+9DEYFpA7YAAAAA ANZ5wMAAAAAA/+9DEYFx/7YAAAAA ANZ5wMAAAAAA/+9DEYF8g7YAAAAA ANZ5wMAAAAAA/+9DEYGGr7YAAAAA ANZ5wMAAAAAA/+9DEYGQ/7YAAAAA ANZ5wMAAAAAA/+9DEYGZg7YAAAAA ANZ5wMAAAAAA/+9DEYGi/7YAAAAA ANZ5wMAAAAAA/+9DEYGqA7YAAAAA ANZ5wMAAAAAA/+9DEYGz/7YAAAAA ANZ5wMAAAAAA/+9DEYG6/7YAAAAA ANZ5wMAAAAAA/+9DEYHH/rYAAAAA ANZ5wMAAAAAA/+9DEYHQ/7YAAAAA ANZ5wMAAAAAA/+9DEYHX/7YAAAAA ANZ5wMAAAAAA/+9DEYHg/rYAAAAA ANZ5wMAAAAAA/+9DEYHmA7YAAAAA ANZ5wMAAAAAA/+9DEYHw/rYAAAAA ANZ5wMAAAAAA/+9DEYIA/bYAAAAA ANZ5wMAAAAAA/+9DEYIM/rYAAAAA ANZ5wMAAAAAA/+9DEYIVg7YAAAAA ANZ5wMAAAAAA/+9DEYId/rYAAAAA ANZ5wMAAAAAA/+9DEYIkA7YAAAAA ANZ5wMAAAAAA/+9DEYIs/rYAAAAA ANZ5wMAAAAAA/+9DEYI1A7YAAAAA ANZ5wMAAAAAA/+9DEYI+vrYAAAAA ANZ5wMAAAAAA/+9DEYJJ/rYAAAAA ANZ5wMAAAAAA/+9DEYJSg7YAAAAA ANZ5wMAAAAAA/+9DEYJcPrYAAAAA ANZ5wMAAAAAA/+9DEYJkAbYAAAAA ANZ5wMAAAAAA/+9DEYJr/rYAAAAA ANZ5wMAAAAAA/+9DEYJ0AbYAAAAA ANZ5wMAAAAAA/+9DEYJ9frYAAAAA ANZ5wMAAAAAA/+9DEYKI/rYAAAAA ANZ5wMAAAAAA/+9DEYKOAbYAAAAA ANZ5wMAAAAAA/+9DEYKXfrYAAAAA ANZ5wMAAAAAA/+9DEYKggbYAAAAA ANZ5wMAAAAAA/+9DEYKnAbYAAAAA ANZ5wMAAAAAA/+9DEYKx/rYAAAAA ANZ5wMAAAAAA/+9DEYK7vrYAAAAA ANZ5wMAAAAAA/+9DEYLHA7YAAAAA ANZ5wMAAAAAA/+9DEYLQvrYAAAAA ANZ5wMAAAAAA/+9DEYLb/rYAAAAA ANZ5wMAAAAAA/+9DEYLiA7YAAAAA ANZ5wMAAAAAA/+9DEYLr/rYAAAAA ANZ5wMAAAAAA/+9DEYLz/rYAAAAA ANZ5wMAAAAAA/+9DEYM8PrYAAAAA ANZ5wMAAAAAA/+9DEYMHg7YAAAAA ANZ5wMAAAAAA/+9DEYMP/rYAAAAA ANZ5wMAAAAAA/+9DEYMaA7YAAAAA ANZ5wMAAAAAA/+9DEYMt/rYAAAAA ANZ5wMAAAAAA/+9DEYMt/rYAAAAA ANZ5wMAAAAAA/+9DEYNCvbYAAAAA ANZ5wMAAAAAA/+9DEYNMg7YAAAAA ANZ5wMAAAAAA/+9DEYNYvbYAAAAA ANZ5wMAAAAAA/+9DEYNhvbYAAAAA ANZ5wMAAAAAA/+9DEYNoA7YAAAAA ANZ5wMAAAAAA/+9DEYNwvbYAAAAA ANZ5wMAAAAAA/+9DEYN5vbYAAAAA ANZ5wMAAAAAA/+9DEYOCvbYAAAAA ANZ5wMAAAAAA/+9DEYON/bYAAAAA ANZ5wMAAAAAA/+9DEYOV/bYAAAAA ANZ5wMAAAAAA/+9DEYOd/bYAAAAA ANZ5wMAAAAAA/+9DEYOj/bYAAAAA ANZ5wMAAAAAA/+9DEYOqvbYAAAAA ANZ5wMAAAAAA/+9DEYOx/bYAAAAA ANZ5wMAAAAAA/+9DEYO7vbYAAAAA ANZ5wMAAAAAA/+9DEYPGvbYAAAAA ANZ5wMAAAAAA/+9DEYPP/bYAAAAA ANZ5wMAAAAAA/+9DEYPY/bYAAAAA ANZ5wMAAAAAA/+9DEYPhA7YAAAAA ANZ5wMAAAAAA/+9DEYPpvbYAAAAA ANZ5wMAAAAAA/+9DEYPy/bYAAAAA ANZ5wMAAAAAA/+9DEYQAvbYAAAAA ANZ5wMAAAAAA/+9DEYQOfbYAAAAA ANZ5wMAAAAAA/+9DEYQWvbYAAAAA ANZ5wMAAAAAA/+9DEYQfvbYAAAAA ANZ5wMAAAAAA/+9DEYQlA7YAAAAA ANZ5wMAAAAAA/+9DEYQq/bYAAAAA ANZ5wMAAAAAA/+9DEYQ0PbYAAAAA ANZ5wMAAAAAA/+9DEYQ9vbYAAAAA ANZ5wMAAAAAA/+9DEYRIvbYAAAAA ANZ5wMAAAAAA/+9DEYRQvbYAAAAA ANZ5wMAAAAAA/+9DEYRbvbYAAAAA ANZ5wMAAAAAA/+9DEYRiA7YAAAAA ANZ5wMAAAAAA/+9DEYRp/bYAAAAA ANZ5wMAAAAAA/+9DEYRyPbYAAAAA ANZ5wMAAAAAA/+9DEYSAfbYAAAAA ANZ5wMAAAAAA/+9DEYSHvbYAAAAA ANZ5wMAAAAAA/+9DEYSTvbYAAAAA ANZ5wMAAAAAA/+9DEYScA7YAAAAA ANZ5wMAAAAAA/+9DEYSj/bYAAAAA ANZ5wMAAAAAA/+9DEYSqPbYAAAAA ANZ5wMAAAAAA/+9DEYSyfbYAAAAA ANZ5wMAAAAAA/+9DEYTA+bYAAAAA ANZ5wMAAAAAA/+9DEYTLPbYAAAAA ANZ5wMAAAAAA/+9DEYTUvbYAAAAA ANZ5wMAAAAAA/+9DEYTeA7YAAAAA ANZ5wMAAAAAA/+9DEYTk/bYAAAAA ANZ5wMAAAAAA/+9DEYTsvbYAAAAA ANZ5wMAAAAAA/+9DEYT2vbYAAAAA ANZ5wMAAAAAA/+9DEYUDvbYAAAAA ANZ5wMAAAAAA/+9DEYUM/bYAAAAA ANZ5wMAAAAAA/+9DEYUU/bYAAAAA ANZ5wMAAAAAA/+9DEYUeA7YAAAAA ANZ5wMAAAAAA/+9DEYUlfbYAAAAA ANZ5wMAAAAAA/+9DEYUsfbYAAAAA ANZ5wMAAAAAA/+9DEYU1vbYAAAAA ANZ5wMAAAAAA/+9DEYVAfbYAAAAA ANZ5wMAAAAAA/+9DEYVJvbYAAAAA ANZ5wMAAAAAA/+9DEYVSvbYAAAAA ANZ5wMAAAAAA/+9DEYVd/bYAAAAA ANZ5wMAAAAAA/+9DEYVlA7YAAAAA ANZ5wMAAAAAA/+9DEYVr/bYAAAAA ANZ5wMAAAAAA/+9DEYV0vbYAAAAA ANZ5wMAAAAAA/+9DEYV+fbYAAAAA ANZ5wMAAAAAA/+9DEYWIfbYAAAAA ANZ5wMAAAAAA/+9DEYWRvbYAAAAA ANZ5wMAAAAAA/+9DEYWbvbYAAAAA ANZ5wMAAAAAA/+9DEYWiA7YAAAAA ANZ5wMAAAAAA/+9DEYWqvbYAAAAA ANZ5wMAAAAAA/+9DEYWzPbYAAAAA ANZ5wMAAAAAA/+9DEYW7/bYAAAAA ANZ5wMAAAAAA/+9DEYXGvbYAAAAA ANZ5wMAAAAAA/+9DEYXP/bYAAAAA ANZ5wMAAAAAA/+9DEYXZA7YAAAAA ANZ5wMAAAAAA/+9DEYXiPbYAAAAA ANZ5wMAAAAAA/+9DEYXqvbYAAAAA ANZ5wMAAAAAA/+9DEYXy/bYAAAAA ANZ5wMAAAAAA/+9DEYYA/bYAAAAA ANZ5wMAAAAAA/+9DEYYNvbYAAAAA ANZ5wMAAAAAA/+9DEYYV/bYAAAAA ANZ5wMAAAAAA/+9DEYYeA7YAAAAA ANZ5wMAAAAAA/+9DEYYmPbYAAAAA ANZ5wMAAAAAA/+9DEYYu/bYAAAAA ANZ5wMAAAAAA/+9DEYY3/bYAAAAA ANZ5wMAAAAAA/+9DEYZBvbYAAAAA ANZ5wMAAAAAA/+9DEYZK/bYAAAAA ANZ5wMAAAAAA/+9DEYZTvbYAAAAA ANZ5wMAAAAAA/+9DEYZd/bYAAAAA ANZ5wMAAAAAA/+9DEYZlA7YAAAAA ANZ5wMAAAAAA/+9DEYZrvbYAAAAA ANZ5wMAAAAAA/+9DEYZ0vbYAAAAA ANZ5wMAAAAAA/+9DEYZ9/bYAAAAA ANZ5wMAAAAAA/+9DEZaHvbYAAAAA ANZ5wMAAAAAA/+9DEZaQvbYAAAAA ANZ5wMAAAAAA/+9DEZaf/bYAAAAA ANZ5wMAAAAAA/+9DEZal/bYAAAAA ANZ5wMAAAAAA/+9DEZasA7YAAAAA ANZ5wMAAAAAA/+9DEZa1/bYAAAAA ANZ5wMAAAAAA/+9DEZb5vbYAAAAA ANZ5wMAAAAAA/+9DEZbD/bYAAAAA ANZ5wMAAAAAA/+9DEZbMvbYAAAAA ANZ5wMAAAAAA/+9DEZbWvbYAAAAA ANZ5wMAAAAAA/+9DEZbfvbYAAAAA ANZ5wMAAAAAA/+9DEZbmA7YAAAAA ANZ5wMAAAAAA/+9DEZbtvbYAAAAA ANZ5wMAAAAAA/+9DEZb2/bYAAAAA ANZ5wMAAAAAA/+9DEZcA/bYAAAAA ANZ5wMAAAAAA/+9DEZcNvbYAAAAA ANZ5wMAAAAAA/+9DEZcXvbYAAAAA ANZ5wMAAAAAA/+9DEZcgA7YAAAAA ANZ5wMAAAAAA/+9DEZcpvbYAAAAA ANZ5wMAAAAAA/+9DEZcxvbYAAAAA ANZ5wMAAAAAA/+9DEZc6vbYAAAAA ANZ5wMAAAAAA/+9DEZdEvbYAAAAA ANZ5wMAAAAAA/+9DEZdPvbYAAAAA ANZ5wMAAAAAA/+9DEZdZA7YAAAAA ANZ5wMAAAAAA/+9DEZdivebYAAAAA ANZ5wMAAAAAA/+9DEZdr/ebYAAAAA ANZ5wMAAAAAA/+9DEZd0febYAAAAA ANZ5wMAAAAAA/+9DEZeAPebYAAAAA ANZ5wMAAAAAA/+9DEZeM/ebYAAAAA ANZ5wMAAAAAA/+9DEZeWgebYAAAAA ANZ5wMAAAAAA/+9DEZegA7YAAAAA ANZ5wMAAAAAA/+9DEZem/ebYAAAAA ANZ5wMAAAAAA/+9DEZew/ebYAAAAA ANZ5wMAAAAAA/+9DEZf5/ebYAAAAA ANZ5wMAAAAAA/+9DEZfFfebYAAAAA ANZ5wMAAAAAA/+9DEZfPgebYAAAAA ANZ5wMAAAAAA/+9DEZfY/ebYAAAAA ANZ5wMAAAAAA/+9DEZfhA7YAAAAA ANZ5wMAAAAAA/+9DEZfqfebYAAAAA ANZ5wMAAAAAA/+9DEZfyfebYAAAAA ANZ5wMAAAAAA/+9DEZgA/ebYAAAAA ANZ5wMAAAAAA/+9DEZgNfebYAAAAA ANZ5wMAAAAAA/+9DEZgW/ebYAAAAA ANZ5wMAAAAAA/+9DEZggA7YAAAAA ANZ5wMAAAAAA/+9DEZgp/ebYAAAAA ANZ5wMAAAAAA/+9DEZgx/ebYAAAAA ANZ5wMAAAAAA/+9DEZhA/ebYAAAAA ANZ5wMAAAAAA/+9DEZhNfebYAAAAA ANZ5wMAAAAAA/+9DEZhXfebYAAAAA ANZ5wMAAAAAA/+9DEZhfgebYAAAAA ANZ5wMAAAAAA/+9DEZhmA7YAAAAA ANZ5wMAAAAAA/+9DEZht/ebYAAAAA ANZ5wMAAAAAA/+9DEZh2/ebYAAAAA ANZ5wMAAAAAA/+9DEZiA/ebYAAAAA ANZ5wMAAAAAA/+9DEZiNfebYAAAAA ANZ5wMAAAAAA/+9DEZiWgebYAAAAA ANZ5wMAAAAAA/+9DEZigA7YAAAAA ANZ5wMAAAAAA/+9DEZimfebYAAAAA ANZ5wMAAAAAA/+9DEZiw/ebYAAAAA ANZ5wMAAAAAA/+9DEZjA/ebYAAAAA ANZ5wMAAAAAA/+9DEZjNfebYAAAAA ANZ5wMAAAAAA/+9DEZjXfebYAAAAA ANZ5wMAAAAAA/+9DEZjfgebYAAAAA ANZ5wMAAAAAA/+9DEZjlA7YAAAAA ANZ5wMAAAAAA/+9DEZjs/ebYAAAAA ANZ5wMAAAAAA/+9DEZj1/ebYAAAAA ANZ5wMAAAAAA/+9DEZkA/ebYAAAAA ANZ5wMAAAAAA/+9DEZkNfebYAAAAA ANZ5wMAAAAAA/+9DEZkW/ebYAAAAA ANZ5wMAAAAAA/+9DEZkfA7YAAAAA ANZ5wMAAAAAA/+9DEZko/ebYAAAAA ANZ5wMAAAAAA/+9DEZkv/ebYAAAAA ANZ5wMAAAAAA/+9DEZk4/ebYAAAAA ANZ5wMAAAAAA/+9DEZlC/ebYAAAAA ANZ5wMAAAAAA/+9DEZlM/ebYAAAAA ANZ5wMAAAAAA/+9DEZlW/ebYAAAAA ANZ5wMAAAAAA/+9DEZlgA7YAAAAA ANZ5wMAAAAAA/+9DEZlp/ebYAAAAA ANZ5wMAAAAAA/+9DEZlx/ebYAAAAA ANZ5wMAAAAAA/+9DEZmAPebYAAAAA ANZ5wMAAAAAA/+9DEZmMfebYAAAAA ANZ5wMAAAAAA/+9DEZmU/ebYAAAAA ANZ5wMAAAAAA/+9DEZmd/ebYAAAAA ANZ5wMAAAAAA/+9DEZmkA7YAAAAA ANZ5wMAAAAAA/+9DEZmsfebYAAAAA ANZ5wMAAAAAA/+9DEZm0/ebYAAAAA ANZ5wMAAAAAA/+9DEZnA/ebYAAAAA ANZ5wMAAAAAA/+9DEZnM/ebYAAAAA ANZ5wMAAAAAA/+9DEZnWgebYAAAAA ANZ5wMAAAAAA/+9DEZnf/ebYAAAAA ANZ5wMAAAAAA/+9DEZnlA7YAAAAA ANZ5wMAAAAAA/+9DEZnt/ebYAAAAA ANZ5wMAAAAAA/+9DEZn2/ebYAAAAA ANZ5wMAAAAAA/+9DEZoA/ebYAAAAA ANZ5wMAAAAAA/+9DEZoNfebYAAAAA ANZ5wMAAAAAA/+9DEZoWgebYAAAAA ANZ5wMAAAAAA/+9DEZofA7YAAAAA ANZ5wMAAAAAA/+9DEZon/ebYAAAAA ANZ5wMAAAAAA/+9DEZov/ebYAAAAA ANZ5wMAAAAAA/+9DEZpA/ebYAAAAA ANZ5wMAAAAAA/+9DEZpM/ebYAAAAA ANZ5wMAAAAAA/+9DEZpW/ebYAAAAA ANZ5wMAAAAAA/+9DEZpgA7YAAAAA ANZ5wMAAAAAA/+9DEZpp/ebYAAAAA ANZ5wMAAAAAA/+9DEZpy/ebYAAAAA ANZ5wMAAAAAA/+9DEZqA/ebYAAAAA ANZ5wMAAAAAA/+9DEZqM/ebYAAAAA ANZ5wMAAAAAA/+9DEZqV/ebYAAAAA ANZ5wMAAAAAA/+9DEZqe/ebYAAAAA ANZ5wMAAAAAA/+9DEZqlA7YAAAAA ANZ5wMAAAAAA/+9DEZqs/ebYAAAAA ANZ5wMAAAAAA/+9DEZq1/ebYAAAAA ANZ5wMAAAAAA/+9DEZrA/ebYAAAAA ANZ5wMAAAAAA/+9DEZrM/ebYAAAAA ANZ5wMAAAAAA/+9DEZrV/ebYAAAAA ANZ5wMAAAAAA/+9DEZre/ebYAAAAA ANZ5wMAAAAAA/+9DEZrlA7YAAAAA ANZ5wMAAAAAA/+9DEZrs/ebYAAAAA ANZ5wMAAAAAA/+9DEZr1/ebYAAAAA ANZ5wMAAAAAA/+9DEZsA/ebYAAAAA ANZ5wMAAAAAA/+9DEZsM/ebYAAAAA ANZ5wMAAAAAA/+9DEZsV/ebYAAAAA ANZ5wMAAAAAA/+9DEZsgA7YAAAAA ANZ5wMAAAAAA/+9DEZso/ebYAAAAA ANZ5wMAAAAAA/+9DEZsv/ebYAAAAA ANZ5wMAAAAAA/+9DEZtA/ebYAAAAA ANZ5wMAAAAAA/+9DEZtM/ebYAAAAA ANZ5wMAAAAAA/+9DEZtW/ebYAAAAA ANZ5wMAAAAAA/+9DEZtgA7YAAAAA ANZ5wMAAAAAA/+9DEZtp/ebYAAAAA ANZ5wMAAAAAA/+9DEZty/ebYAAAAA ANZ5wMAAAAAA/+9DEZuA/ebYAAAAA ANZ5wMAAAAAA/+9DEZuM/ebYAAAAA ANZ5wMAAAAAA/+9DEZuW/ebYAAAAA ANZ5wMAAAAAA/+9DEZugA7YAAAAA ANZ5wMAAAAAA/+9DEZup/ebYAAAAA ANZ5wMAAAAAA/+9DEZuy/ebYAAAAA ANZ5wMAAAAAA/+9DEZvA/ebYAAAAA ANZ5wMAAAAAA/+9DEZvM/ebYAAAAA ANZ5wMAAAAAA/+9DEZvW/ebYAAAAA ANZ5wMAAAAAA/+9DEZvgA7YAAAAA ANZ5wMAAAAAA/+9DEZvp/ebYAAAAA ANZ5wMAAAAAA/+9DEZvy/ebYAAAAA ANZ5wMAAAAAA/+9DEZwA/ebYAAAAA ANZ5wMAAAAAA/+9DEZwM/ebYAAAAA ANZ5wMAAAAAA/+9DEZwW/ebYAAAAA ANZ5wMAAAAAA/+9DEZwgA7YAAAAA ANZ5wMAAAAAA/+9DEZwp/ebYAAAAA ANZ5wMAAAAAA/+9DEZwy/ebYAAAAA ANZ5wMAAAAAA/+9DEZxA/ebYAAAAA ANZ5wMAAAAAA/+9DEZxM/ebYAAAAA ANZ5wMAAAAAA/+9DEZxW/ebYAAAAA ANZ5wMAAAAAA/+9DEZxgA7YAAAAA ANZ5wMAAAAAA/+9DEZxp/ebYAAAAA ANZ5wMAAAAAA/+9DEZxy/ebYAAAAA ANZ5wMAAAAAA/+9DEZyA/ebYAAAAA ANZ5wMAAAAAA/+9DEZyM/ebYAAAAA ANZ5wMAAAAAA/+9DEZyW/ebYAAAAA ANZ5wMAAAAAA/+9DEZygA7YAAAAA ANZ5wMAAAAAA/+9DEZyp/ebYAAAAA ANZ5wMAAAAAA/+9DEZyy/ebYAAAAA ANZ5wMAAAAAA/+9DEZzA/ebYAAAAA ANZ5wMAAAAAA/+9DEZzM/ebYAAAAA ANZ5wMAAAAAA/+9DEZzW/ebYAAAAA ANZ5wMAAAAAA/+9DEZzgA7YAAAAA ANZ5wMAAAAAA/+9DEZzp/ebYAAAAA ANZ5wMAAAAAA/+9DEZzy/ebYAAAAA ANZ5wMAAAAAA/+9DEZ0A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ0M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ0W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ0gA7YAAAAA ANZ5wMAAAAAA/+9DEZ0p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ0y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ1A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ1M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ1W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ1gA7YAAAAA ANZ5wMAAAAAA/+9DEZ1p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ1y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ2A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ2M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ2W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ2gA7YAAAAA ANZ5wMAAAAAA/+9DEZ2p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ2y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ3A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ3M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ3W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ3gA7YAAAAA ANZ5wMAAAAAA/+9DEZ3p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ3y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ4A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ4M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ4W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ4gA7YAAAAA ANZ5wMAAAAAA/+9DEZ4p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ4y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ5A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ5M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ5W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ5gA7YAAAAA ANZ5wMAAAAAA/+9DEZ5p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ5y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ6A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ6M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ6W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ6gA7YAAAAA ANZ5wMAAAAAA/+9DEZ6p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ6y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ7A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ7M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ7W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ7gA7YAAAAA ANZ5wMAAAAAA/+9DEZ7p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ7y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ8A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ8M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ8W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ8gA7YAAAAA ANZ5wMAAAAAA/+9DEZ8p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ8y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ9A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ9M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ9W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ9gA7YAAAAA ANZ5wMAAAAAA/+9DEZ9p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ9y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ+A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ+M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ+W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ+gA7YAAAAA ANZ5wMAAAAAA/+9DEZ+p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ+y/ebYAAAAA ANZ5wMAAAAAA/+9DEZ/A/ebYAAAAA ANZ5wMAAAAAA/+9DEZ/M/ebYAAAAA ANZ5wMAAAAAA/+9DEZ/W/ebYAAAAA ANZ5wMAAAAAA/+9DEZ/gA7YAAAAA ANZ5wMAAAAAA/+9DEZ/p/ebYAAAAA ANZ5wMAAAAAA/+9DEZ/y/ebYAAAAA');
    }
  }, []);

  const prevOrdersCountRef = useRef(orders.length);
  useEffect(() => {
    if (isAdminAuthenticated && orders.length > prevOrdersCountRef.current) {
        const newOrder = orders[0];
        if (newOrder && newOrder.status === OrderStatus.Placed) {
            audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
        }
    }
    prevOrdersCountRef.current = orders.length;
  }, [orders, isAdminAuthenticated]);

  // Save/load cart and auth state to/from local/session storage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    sessionStorage.setItem('isAdminAuthenticated', JSON.stringify(isAdminAuthenticated));
  }, [isAdminAuthenticated]);

  useEffect(() => {
    if (currentStudent) {
      sessionStorage.setItem('currentStudent', JSON.stringify(currentStudent));
    } else {
      sessionStorage.removeItem('currentStudent');
    }
  }, [currentStudent]);


  // --- Firestore update functions ---
  
  const updateShopSettings = async (settings: Partial<ShopSettings>) => {
    const settingsDocRef = doc(db, 'settings', 'shop');
    await updateDoc(settingsDocRef, settings);
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const orderDocRef = doc(db, 'orders', orderId);
    await updateDoc(orderDocRef, { status });
  };
  
  const updatePaymentStatus = async (orderId: string, status: PaymentStatus) => {
    const orderDocRef = doc(db, 'orders', orderId);
    await updateDoc(orderDocRef, { paymentStatus: status });
  };

  const updateOrderReadyTime = async (orderId: string, minutesFromNow: number) => {
    const newReadyTime = Timestamp.fromMillis(Date.now() + minutesFromNow * 60 * 1000);
    const orderDocRef = doc(db, 'orders', orderId);
    await updateDoc(orderDocRef, { estimatedReadyTime: newReadyTime });
  };

  const addOrder = async (orderData: Omit<Order, 'id' | 'status' | 'createdAt' | 'estimatedReadyTime' | 'paymentStatus'>): Promise<Order> => {
    if(!shopSettings) throw new Error("Shop settings not loaded");

    const prepTimes = orderData.items.map(item => item.menuItem.prepTime || 0).sort((a, b) => b - a);
    const longestPrepTime = prepTimes[0] || 0;
    const additionalItemsTime = orderData.items.length > 1 ? orderData.items.length - 1 : 0;
    const totalPrepTime = (longestPrepTime || 10) + additionalItemsTime + shopSettings.surgeTime;
    
    const newOrderData = {
      ...orderData,
      status: OrderStatus.Placed,
      paymentStatus: orderData.paymentMethod === PaymentMethod.UPI ? PaymentStatus.Pending : PaymentStatus.Paid,
      createdAt: serverTimestamp(),
      estimatedReadyTime: Timestamp.fromMillis(Date.now() + totalPrepTime * 60 * 1000),
    };
    
    const docRef = await addDoc(collection(db, 'orders'), newOrderData);
    
    return { ...newOrderData, id: docRef.id, createdAt: Date.now(), estimatedReadyTime: (newOrderData.estimatedReadyTime).toMillis() };
  };

  const cancelOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        const createdAt = order.createdAt instanceof Timestamp ? order.createdAt.toMillis() : order.createdAt;
        const isCancellable = Date.now() - createdAt < 2 * 60 * 1000 && order.status === OrderStatus.Placed;
        if (isCancellable) {
            const orderDocRef = doc(db, 'orders', orderId);
            await updateDoc(orderDocRef, { status: OrderStatus.Cancelled });
        }
    }
  };
  
  const confirmPaymentSent = async (orderId: string) => {
    const orderDocRef = doc(db, 'orders', orderId);
    await updateDoc(orderDocRef, { paymentStatus: PaymentStatus.Verifying });
  };

  // Helper to find category and item for updates
  const findCategoryByItemId = (itemId: number) => {
    return menu.find(category => category.items.some(item => item.id === itemId));
  }

  const updateItemPrice = async (itemId: number, newPrice: number) => {
    const category = findCategoryByItemId(itemId);
    if (category) {
      const updatedItems = category.items.map(item => item.id === itemId ? { ...item, price: newPrice } : item);
      const categoryDocRef = doc(db, 'menu', category.id);
      await updateDoc(categoryDocRef, { items: updatedItems });
    }
  };

  const updateItemPrepTime = async (itemId: number, newPrepTime: number) => {
    const category = findCategoryByItemId(itemId);
    if (category) {
      const updatedItems = category.items.map(item => item.id === itemId ? { ...item, prepTime: newPrepTime } : item);
      const categoryDocRef = doc(db, 'menu', category.id);
      await updateDoc(categoryDocRef, { items: updatedItems });
    }
  };

  const toggleItemAvailability = async (itemId: number) => {
    const category = findCategoryByItemId(itemId);
    if (category) {
      const updatedItems = category.items.map(item => item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item);
      const categoryDocRef = doc(db, 'menu', category.id);
      await updateDoc(categoryDocRef, { items: updatedItems });
    }
  };
  
  const toggleCategoryAvailability = async (categoryId: string, isAvailable: boolean) => {
    const category = menu.find(c => c.id === categoryId);
    if(category) {
      const updatedItems = category.items.map(item => ({...item, isAvailable}));
      const categoryDocRef = doc(db, 'menu', category.id);
      await updateDoc(categoryDocRef, { items: updatedItems });
    }
  }

  const addMenuItem = async (newItemData: Omit<MenuItem, 'id'>, categoryId: string) => {
    const category = menu.find(c => c.id === categoryId);
    if (category) {
        const maxId = Math.max(0, ...menu.flatMap(c => c.items.map(i => i.id)));
        const newItemWithId = { ...newItemData, id: maxId + 1 };
        const updatedItems = [...category.items, newItemWithId];
        const categoryDocRef = doc(db, 'menu', categoryId);
        await updateDoc(categoryDocRef, { items: updatedItems });
    }
  };

  const addBulkMenuItems = async (items: NewBulkItem[]) => {
    const nutritionPromises = items.map(item => getNutritionInfo(item.name).catch(e => {
        console.error(`Failed to get nutrition for ${item.name}`, e);
        return { calories: 'N/A', sugar: 'N/A', protein: 'N/A' };
    }));
    const nutritionResults = await Promise.all(nutritionPromises);
    
    const batch = writeBatch(db);
    const menuCollectionRef = collection(db, 'menu');
    const menuSnapshot = await getDocs(menuCollectionRef);
    const currentMenu: MenuCategory[] = menuSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuCategory));

    let maxId = Math.max(0, ...currentMenu.flatMap(c => c.items.map(i => i.id)));
    
    const categoriesToUpdate: { [key: string]: MenuCategory } = {};

    items.forEach((itemData, index) => {
        maxId++;
        const newItem: MenuItem = {
            id: maxId,
            name: itemData.name.trim(),
            price: itemData.price,
            prepTime: itemData.prepTime,
            volume: itemData.volume ? itemData.volume.trim() : '',
            isAvailable: true,
            isBestseller: false,
            nutritionInfo: nutritionResults[index],
        };

        const categoryNameLower = itemData.categoryName.trim().toLowerCase();
        let category = currentMenu.find(c => c.name.toLowerCase() === categoryNameLower);
        let categoryId = category?.id;

        if (!categoryId) {
            categoryId = itemData.categoryName.trim().toLowerCase().replace(/\s+/g, '-');
        }
        
        if (!categoriesToUpdate[categoryId]) {
            categoriesToUpdate[categoryId] = category 
                ? { ...category }
                : { id: categoryId, name: itemData.categoryName.trim(), items: [] };
        }
        categoriesToUpdate[categoryId].items.push(newItem);
    });

    for (const categoryId in categoriesToUpdate) {
        const categoryDocRef = doc(db, 'menu', categoryId);
        batch.set(categoryDocRef, categoriesToUpdate[categoryId], { merge: true });
    }

    await batch.commit();
  };

  // --- Cart and Auth functions (Local State) ---

  const addToCart = (newItemData: Omit<CartItem, 'id'>) => {
    setCart(prev => {
        const existingItem = prev.find(item => 
            item.menuItem.id === newItemData.menuItem.id && 
            JSON.stringify(item.customizations) === JSON.stringify(newItemData.customizations)
        );
        if(existingItem) {
            return prev.map(item => 
                item.id === existingItem.id 
                ? { ...item, quantity: item.quantity + newItemData.quantity} 
                : item
            );
        }
        const newCartItem: CartItem = {
            ...newItemData,
            id: `${newItemData.menuItem.id}-${Date.now()}`
        }
        return [...prev, newCartItem];
    });
  };
  
  const updateCartItemQuantity = (cartItemId: string, quantity: number) => {
     if (quantity <= 0) {
       setCart(prev => prev.filter(item => item.id !== cartItemId));
     } else {
       setCart(prev => prev.map(item => item.id === cartItemId ? { ...item, quantity } : item));
     }
  };

  const clearCart = () => setCart([]);
  const getCartTotal = () => cart.reduce((total, item) => total + item.menuItem.price * item.quantity, 0);
  
  const getDefaultItem = (menuItemId: number) => cart.find(item => 
        item.menuItem.id === menuItemId &&
        item.customizations.iceLevel === 'regular' &&
        item.customizations.sugarLevel === 'regular' &&
        item.customizations.notes === ''
    );
  
  const getDefaultItemQuantity = (menuItemId: number) => getDefaultItem(menuItemId)?.quantity || 0;
  
  const incrementDefaultItem = (menuItemId: number) => {
    const defaultItem = getDefaultItem(menuItemId);
    if(defaultItem) {
        updateCartItemQuantity(defaultItem.id, defaultItem.quantity + 1);
    } else {
        const menuItem = menu.flatMap(c => c.items).find(i => i.id === menuItemId);
        if(menuItem) {
            addToCart({
                menuItem,
                quantity: 1,
                customizations: { sugarLevel: 'regular', iceLevel: 'regular', notes: ''}
            })
        }
    }
  }
  
  const decrementDefaultItem = (menuItemId: number) => {
      const defaultItem = getDefaultItem(menuItemId);
      if(defaultItem) {
          updateCartItemQuantity(defaultItem.id, defaultItem.quantity - 1);
      }
  }

  const loginAdmin = (pin: string) => {
    if(pin === ADMIN_PIN) {
        setIsAdminAuthenticated(true);
        return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('isAdminAuthenticated');
  };
  
  const loginStudent = (name: string, phone: string) => {
    const studentData: Student = { id: phone, name, phone };
    setCurrentStudent(studentData);
  };
  
  const logoutStudent = () => {
      setCurrentStudent(null);
      sessionStorage.removeItem('currentStudent');
  }
  
  const getStudentOrders = () => {
    if (!currentStudent) return [];
    return orders.filter(o => o.studentId === currentStudent.id);
  }

  return (
    <ShopContext.Provider value={{
      menu, orders, shopSettings, cart, isAdminAuthenticated, currentStudent,
      updateShopSettings, updateOrderStatus, updatePaymentStatus, updateOrderReadyTime,
      updateItemPrice, updateItemPrepTime, toggleItemAvailability, toggleCategoryAvailability,
      addMenuItem, addBulkMenuItems, addOrder, cancelOrder, confirmPaymentSent, addToCart, updateCartItemQuantity, clearCart, getCartTotal,
      getDefaultItemQuantity, incrementDefaultItem, decrementDefaultItem,
      loginAdmin, logoutAdmin, loginStudent, logoutStudent, getStudentOrders
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = (): ShopContextType => {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};