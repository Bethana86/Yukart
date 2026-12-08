export type UserRole = 'buyer' | 'seller';

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
  authProvider?: 'email' | 'google' | 'demo';
}

export type ClothingCategory =
  | 'Men'
  | 'Women'
  | 'Ethnic'
  | 'Streetwear'
  | 'Kids'
  | 'Accessories';

export interface Product {
  id: string; // Auto-generated Product ID, e.g. BYK-2026-0001
  name: string;
  brand: string;
  category: ClothingCategory;
  description: string;
  fabricCare?: string;
  color?: string;
  sizes: string[]; // e.g., ['S', 'M', 'L', 'XL']
  mrp: number; // Original price in INR
  offerPercent: number; // Discount % (0 - 90)
  offerLabel?: string; // e.g. "FESTIVE20" or "SEASON SALE"
  price: number; // Final discounted price
  images: string[]; // Single or multiple image URLs / Data URLs
  stock: number;
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: {
    productId: string;
    name: string;
    image: string;
    size: string;
    quantity: number;
    unitPrice: number;
    mrp: number;
  }[];
  subtotal: number;
  totalSavings: number;
  shippingFee: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  upiId?: string;
  transactionId: string;
  paymentStatus: 'paid' | 'pending_cod';
  orderStatus: 'confirmed' | 'packed' | 'shipped' | 'delivered';
  createdAt: string;
}
