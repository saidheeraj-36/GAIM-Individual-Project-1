import { MenuCategory } from './types';

export const ADMIN_PIN = '363636';

export const INITIAL_MENU: MenuCategory[] = [
  {
    id: 'coffee',
    name: 'Coffee',
    items: [
      { id: 1, name: 'Cold Coffee', price: 55, prepTime: 5, isAvailable: true, volume: '300ml', isBestseller: true, nutritionInfo: { calories: '190 kcal', sugar: '25g', protein: '8g' } },
      { id: 2, name: 'Vanilla', price: 60, prepTime: 5, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '210 kcal', sugar: '28g', protein: '8g' } },
      { id: 3, name: 'Hazelnut', price: 60, prepTime: 5, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '215 kcal', sugar: '28g', protein: '8g' } },
      { id: 4, name: 'Cappuccino', price: 60, prepTime: 5, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '150 kcal', sugar: '18g', protein: '9g' } },
      { id: 5, name: 'Irish', price: 60, prepTime: 5, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '210 kcal', sugar: '27g', protein: '8g' } },
      { id: 6, name: 'Mocha', price: 60, prepTime: 5, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '230 kcal', sugar: '30g', protein: '8g' } },
      { id: 7, name: 'Caramel', price: 60, prepTime: 5, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '240 kcal', sugar: '32g', protein: '8g' } },
    ],
  },
  {
    id: 'ice-tea',
    name: 'Ice Tea',
    items: [
      { id: 8, name: 'Blue Berry Ice Tea', price: 35, prepTime: 3, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '90 kcal', sugar: '22g', protein: '0g' } },
      { id: 9, name: 'Lemon Ice Tea', price: 35, prepTime: 3, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '85 kcal', sugar: '21g', protein: '0g' } },
      { id: 10, name: 'Peach Ice Tea', price: 35, prepTime: 3, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '88 kcal', sugar: '21g', protein: '0g' } },
      { id: 11, name: 'Watermelon Ice Tea', price: 40, prepTime: 4, isAvailable: true, volume: '300ml', nutritionInfo: { calories: '95 kcal', sugar: '23g', protein: '0g' } },
    ],
  },
  {
    id: 'shake',
    name: 'Shake',
    items: [
      { id: 12, name: 'Chocolate Shake', price: 50, prepTime: 6, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '360 kcal', sugar: '45g', protein: '10g' } },
      { id: 13, name: 'Strawberry Shake', price: 50, prepTime: 6, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '340 kcal', sugar: '42g', protein: '10g' } },
      { id: 14, name: 'Rose Shake', price: 50, prepTime: 6, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '330 kcal', sugar: '40g', protein: '9g' } },
      { id: 15, name: 'Kesar / Badam Shake', price: 60, prepTime: 7, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '380 kcal', sugar: '40g', protein: '12g' } },
      { id: 16, name: 'Cold Bournvita', price: 50, prepTime: 4, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '280 kcal', sugar: '30g', protein: '10g' } },
      { id: 17, name: 'Kit-Kit Coco Shake', price: 55, prepTime: 7, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '410 kcal', sugar: '50g', protein: '11g' } },
      { id: 18, name: 'Oreo Shake', price: 55, prepTime: 7, isAvailable: true, volume: '250ml', isBestseller: true, nutritionInfo: { calories: '430 kcal', sugar: '55g', protein: '11g' } },
    ],
  },
  {
    id: 'fresh-fruit-shake',
    name: 'Fresh Fruit Shake',
    items: [
      { id: 19, name: 'Banana Shake', price: 45, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '250 kcal', sugar: '30g', protein: '9g' } },
      { id: 20, name: 'Chiku Shake', price: 50, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '240 kcal', sugar: '28g', protein: '8g' } },
      { id: 21, name: 'Kiwi Shake', price: 60, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '220 kcal', sugar: '25g', protein: '8g' } },
      { id: 22, name: 'Apple Shake', price: 60, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '230 kcal', sugar: '26g', protein: '8g' } },
    ],
  },
  {
    id: 'fresh-fruit-juice',
    name: 'Fresh fruit juice',
    items: [
      { id: 23, name: 'Water Melon Juice', price: 40, prepTime: 4, isAvailable: true, volume: '250ml', isBestseller: true, nutritionInfo: { calories: '90 kcal', sugar: '20g', protein: '1g' } },
      { id: 24, name: 'Mosambi Juice', price: 50, prepTime: 4, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '110 kcal', sugar: '25g', protein: '1g' } },
      { id: 25, name: 'Orange Juice', price: 55, prepTime: 4, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '115 kcal', sugar: '24g', protein: '2g' } },
      { id: 26, name: 'Pineapple Juice', price: 55, prepTime: 4, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '130 kcal', sugar: '28g', protein: '1g' } },
      { id: 27, name: 'Grape Juice', price: 50, prepTime: 4, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '150 kcal', sugar: '35g', protein: '1g' } },
      { id: 28, name: 'Mango Juice (Seasonal)', price: 50, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '160 kcal', sugar: '34g', protein: '1g' } },
      { id: 29, name: 'Kiwi Juice (Seasonal)', price: 60, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '140 kcal', sugar: '29g', protein: '2g' } },
      { id: 30, name: 'Aanar Juice', price: 70, prepTime: 6, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '170 kcal', sugar: '38g', protein: '2g' } },
      { id: 31, name: 'Coconut Water', price: 60, prepTime: 2, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '50 kcal', sugar: '10g', protein: '1g' } },
      { id: 32, name: 'Lemon Juse', price: 25, prepTime: 3, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '60 kcal', sugar: '15g', protein: '0g' } },
    ],
  },
  {
    id: 'fresh-fruit-salad',
    name: 'Fresh (fruit Salad)',
    items: [
      { id: 33, name: 'Mix Fruit Dish', price: 55, prepTime: 8, isAvailable: true, nutritionInfo: { calories: '120 kcal', sugar: '25g', protein: '2g' } },
      { id: 34, name: 'Apple', price: 50, prepTime: 4, isAvailable: true, nutritionInfo: { calories: '100 kcal', sugar: '20g', protein: '1g' } },
      { id: 35, name: 'Banana', price: 45, prepTime: 3, isAvailable: true, nutritionInfo: { calories: '110 kcal', sugar: '22g', protein: '1g' } },
      { id: 36, name: 'Water Melon', price: 40, prepTime: 4, isAvailable: true, nutritionInfo: { calories: '80 kcal', sugar: '18g', protein: '1g' } },
      { id: 37, name: 'Pine Apple', price: 50, prepTime: 5, isAvailable: true, nutritionInfo: { calories: '90 kcal', sugar: '20g', protein: '1g' } },
      { id: 38, name: 'Kiwi', price: 60, prepTime: 5, isAvailable: true, nutritionInfo: { calories: '95 kcal', sugar: '19g', protein: '1g' } },
    ],
  },
  {
    id: 'lassi',
    name: 'Lassi',
    items: [
      { id: 39, name: 'Rose Lassi', price: 40, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '220 kcal', sugar: '28g', protein: '8g' } },
      { id: 40, name: 'Mango Lassi', price: 50, prepTime: 5, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '240 kcal', sugar: '32g', protein: '8g' } },
      { id: 41, name: 'Ice Cream Lassi', price: 50, prepTime: 6, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '290 kcal', sugar: '38g', protein: '9g' } },
      { id: 42, name: 'Dry Fruit lassi', price: 60, prepTime: 7, isAvailable: true, volume: '250ml', nutritionInfo: { calories: '320 kcal', sugar: '35g', protein: '11g' } },
    ],
  },
  {
    id: 'buttermilk',
    name: 'Butter Milk',
    items: [
      { id: 43, name: 'Butter Milk', price: 20, prepTime: 2, isAvailable: true, nutritionInfo: { calories: '60 kcal', sugar: '5g', protein: '4g' } },
    ]
  }
];

export const UPI_ID = 'Paytm.s17kcvo@pty'; // Replace with the vendor's actual UPI ID
export const UPI_NAME = 'SHIVAM YADAV'; // Replace with the vendor's name