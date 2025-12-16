import { Product } from './types';

// --- PRODUCTS DATA (24 items across 5 categories) ---
export const PRODUCTS: Product[] = [
  // Electronics (6)
  { id: '1', name: 'Wireless Earbuds', price: 899, originalPrice: 1299, discount: 31, image: '', category: 'electronics', seller: 'TechHub', rating: 4.5, reviews: 234, condition: 'New' },
  { id: '2', name: 'Phone Stand', price: 299, image: '', category: 'electronics', seller: 'GadgetStore', rating: 4.3, reviews: 156, condition: 'Like New' },
  { id: '3', name: 'USB-C Cable', price: 199, originalPrice: 399, discount: 50, image: '', category: 'electronics', seller: 'TechHub', rating: 4.7, reviews: 445, condition: 'New' },
  { id: '4', name: 'Laptop Sleeve', price: 599, image: '', category: 'electronics', seller: 'GadgetStore', rating: 4.4, reviews: 187, condition: 'Good' },
  { id: '5', name: 'Portable Charger', price: 1299, originalPrice: 1999, discount: 35, image: '', category: 'electronics', seller: 'TechHub', rating: 4.6, reviews: 321, condition: 'New' },
  { id: '6', name: 'Bluetooth Speaker', price: 1799, image: '', category: 'electronics', seller: 'SoundWave', rating: 4.8, reviews: 567, condition: 'Like New' },
  
  // Clothing (6)
  { id: '7', name: 'Vintage Denim Jacket', price: 1499, originalPrice: 2499, discount: 40, image: '', category: 'clothing', seller: 'StyleHub', rating: 4.6, reviews: 178, condition: 'Good' },
  { id: '8', name: 'Cotton T-Shirt', price: 399, image: '', category: 'clothing', seller: 'FashionZone', rating: 4.2, reviews: 234, condition: 'New' },
  { id: '9', name: 'Hoodie', price: 899, originalPrice: 1499, discount: 40, image: '', category: 'clothing', seller: 'StyleHub', rating: 4.5, reviews: 312, condition: 'Like New' },
  { id: '10', name: 'Jeans', price: 1299, image: '', category: 'clothing', seller: 'DenimCo', rating: 4.4, reviews: 267, condition: 'Good' },
  { id: '11', name: 'Sneakers', price: 2499, originalPrice: 3999, discount: 38, image: '', category: 'clothing', seller: 'FootwearPlus', rating: 4.7, reviews: 456, condition: 'New' },
  { id: '12', name: 'Baseball Cap', price: 499, image: '', category: 'clothing', seller: 'StyleHub', rating: 4.3, reviews: 145, condition: 'Like New' },
  
  // Books (4)
  { id: '13', name: 'Psychology Textbook', price: 699, originalPrice: 1299, discount: 46, image: '', category: 'books', seller: 'BookNest', rating: 4.8, reviews: 234, condition: 'Good' },
  { id: '14', name: 'Physics Notes', price: 299, image: '', category: 'books', seller: 'StudyMart', rating: 4.5, reviews: 123, condition: 'Fair' },
  { id: '15', name: 'Novel Collection', price: 899, originalPrice: 1499, discount: 40, image: '', category: 'books', seller: 'BookNest', rating: 4.6, reviews: 189, condition: 'Good' },
  { id: '16', name: 'Chemistry Lab Manual', price: 499, image: '', category: 'books', seller: 'StudyMart', rating: 4.4, reviews: 167, condition: 'Fair' },
  
  // Accessories (4)
  { id: '17', name: 'Backpack', price: 1299, originalPrice: 1999, discount: 35, image: '', category: 'accessories', seller: 'BagWorld', rating: 4.7, reviews: 345, condition: 'New' },
  { id: '18', name: 'Watch', price: 1999, image: '', category: 'accessories', seller: 'TimeZone', rating: 4.5, reviews: 278, condition: 'Like New' },
  { id: '19', name: 'Sunglasses', price: 799, originalPrice: 1299, discount: 38, image: '', category: 'accessories', seller: 'EyewearHub', rating: 4.6, reviews: 234, condition: 'Good' },
  { id: '20', name: 'Leather Wallet', price: 599, image: '', category: 'accessories', seller: 'BagWorld', rating: 4.4, reviews: 189, condition: 'New' },
  
  // Home (4)
  { id: '21', name: 'Desk Lamp', price: 899, originalPrice: 1499, discount: 40, image: '', category: 'home', seller: 'HomeEssentials', rating: 4.6, reviews: 267, condition: 'Like New' },
  { id: '22', name: 'Wall Clock', price: 599, image: '', category: 'home', seller: 'DecorPlus', rating: 4.3, reviews: 145, condition: 'Good' },
  { id: '23', name: 'Plant Pot', price: 299, originalPrice: 499, discount: 40, image: '', category: 'home', seller: 'HomeEssentials', rating: 4.5, reviews: 178, condition: 'New' },
  { id: '24', name: 'Photo Frame', price: 399, image: '', category: 'home', seller: 'DecorPlus', rating: 4.4, reviews: 123, condition: 'Like New' },
];
