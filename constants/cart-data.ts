import type { CartItemType } from '@/components/cart/CartItem';

export const CART_ITEMS: CartItemType[] = [
  {
    id: '1',
    title: 'iPhone 13 Pro (128GB, Graphite)',
    price: 45000,
    quantity: 1,
    condition: 'Like New',
    storeName: 'TechDeals',
    type: 'sell',
    image: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=400&auto=format&fit=crop&q=60',
  },
  {
    id: '2',
    title: 'MacBook Pro M1 (Rental)',
    price: 1200,
    quantity: 3,
    condition: 'Excellent',
    storeName: 'Rent-A-Tech',
    type: 'lend',
    rentPeriod: 'per day',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&auto=format&fit=crop&q=60',
  },
  {
    id: '3',
    title: 'Premium Study Table with Drawer',
    price: 2500,
    quantity: 1,
    condition: 'Good',
    storeName: 'Dorm Essentials',
    type: 'sell',
    image: 'https://images.unsplash.com/photo-1616628182507-2f5e69edbec3?w=400&auto=format&fit=crop&q=60',
  },
];
