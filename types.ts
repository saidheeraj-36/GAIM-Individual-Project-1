import { Timestamp } from 'firebase/firestore';

export interface NutritionInfo {
  calories: string;
  sugar: string;
  protein: string;
}

export type DeliveryOption = 'pickup' | 'delivery';

export interface MenuItem {
  id: number;
  name:string;
  price: number;
  prepTime: number; // in minutes
  isAvailable: boolean;
  isBestseller?: boolean;
  volume?: string;
  nutritionInfo?: NutritionInfo;
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

export type SugarLevel = 'regular' | 'less' | 'none';
export type IceLevel = 'regular' | 'less' | 'none';


export interface CartItem {
  id: string; // Unique identifier for each cart item instance
  menuItem: MenuItem;
  quantity: number;
  customizations: {
    sugarLevel: SugarLevel;
    iceLevel: IceLevel;
    notes: string;
  };
}

export enum OrderStatus {
  Placed = 'Placed',
  InProgress = 'In-Progress',
  Ready = 'Ready for Pickup',
  Completed = 'Completed',
  Declined = 'Declined',
  Cancelled = 'Cancelled',
}

export enum PaymentMethod {
    PayOnPickup = 'Pay on Pickup',
    UPI = 'UPI',
}

export enum PaymentStatus {
    Pending = 'Pending',
    Verifying = 'Verifying',
    Paid = 'Paid',
}

export interface Student {
    id: string; // phone number
    name: string;
    phone: string;
}

export interface Order {
  id: string;
  studentId: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryOption: DeliveryOption;
  roomNumber?: string;
  createdAt: Timestamp | number; // Can be a Firestore Timestamp or a number for local operations
  estimatedReadyTime: Timestamp | number; // Can be a Firestore Timestamp or a number for local operations
}

export interface ShopSettings {
  isOpen: boolean;
  backInMinutes: number;
  surgeTime: number; // in minutes
  deliveryFee: number;
  minDeliveryAmount: number;
}

export interface NewBulkItem {
  name: string;
  price: number;
  prepTime: number;
  categoryName: string;
  volume?: string;
}

export interface ShopContextType {
  menu: MenuCategory[];
  orders: Order[];
  shopSettings: ShopSettings | null;
  cart: CartItem[];
  isAdminAuthenticated: boolean;
  currentStudent: Student | null;
  updateShopSettings: (settings: Partial<ShopSettings>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updatePaymentStatus: (orderId: string, status: PaymentStatus) => Promise<void>;
  updateOrderReadyTime: (orderId: string, minutesFromNow: number) => Promise<void>;
  updateItemPrice: (itemId: number, newPrice: number) => Promise<void>;
  updateItemPrepTime: (itemId: number, newPrepTime: number) => Promise<void>;
  toggleItemAvailability: (itemId: number) => Promise<void>;
  toggleCategoryAvailability: (categoryId: string, isAvailable: boolean) => Promise<void>;
  addMenuItem: (newItemData: Omit<MenuItem, 'id'>, categoryId: string) => Promise<void>;
  addBulkMenuItems: (items: NewBulkItem[]) => Promise<void>;
  addOrder: (order: Omit<Order, 'id' | 'status' | 'createdAt' | 'estimatedReadyTime' | 'paymentStatus'>) => Promise<Order>;
  cancelOrder: (orderId: string) => Promise<void>;
  confirmPaymentSent: (orderId: string) => Promise<void>;
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateCartItemQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getDefaultItemQuantity: (menuItemId: number) => number;
  incrementDefaultItem: (menuItemId: number) => void;
  decrementDefaultItem: (menuItemId: number) => void;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  loginStudent: (name: string, phone: string) => void;
  logoutStudent: () => void;
  getStudentOrders: () => Order[];
}