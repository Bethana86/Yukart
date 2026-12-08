import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { SEED_PRODUCTS } from '../lib/seedData';
import type {
  AppUser,
  CartItem,
  Order,
  PaymentMethod,
  Product,
  ShippingAddress,
  UserRole,
} from '../types';

const LS_PRODUCTS = 'yukart_products_v1';
const LS_CART = 'yukart_cart_v1';
const LS_USER = 'yukart_current_user_v1';
const LS_USERS = 'yukart_users_v1';
const LS_ORDERS = 'yukart_orders_v1';

interface LocalUserRecord extends AppUser {
  password?: string;
}

interface StoreContextValue {
  products: Product[];
  loadingProducts: boolean;
  user: AppUser | null;
  cart: CartItem[];
  orders: Order[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;

  // Product actions
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  // Auth actions
  registerUser: (params: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
  }) => Promise<AppUser>;
  loginUser: (email: string, password: string) => Promise<AppUser>;
  loginWithGoogle: (role?: UserRole) => Promise<AppUser>;
  loginDemo: (role: UserRole) => void;
  logoutUser: () => Promise<void>;

  // Cart actions
  addToCart: (product: Product, size: string, quantity?: number) => void;
  updateCartQty: (productId: string, size: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  clearCart: () => void;

  // Checkout / Orders
  placeOrder: (params: {
    shippingAddress: ShippingAddress;
    paymentMethod: PaymentMethod;
    upiId?: string;
    transactionId: string;
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: Order['orderStatus']) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [user, setUser] = useState<AppUser | null>(() => readLS<AppUser | null>(LS_USER, null));
  const [cart, setCart] = useState<CartItem[]>(() => readLS<CartItem[]>(LS_CART, []));
  const [orders, setOrders] = useState<Order[]>(() => readLS<Order[]>(LS_ORDERS, []));
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Load products from Firestore or LocalStorage
  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingProducts(true);
      if (isFirebaseConfigured && db) {
        try {
          const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
          const snap = await getDocs(q);
          if (!active) return;
          if (snap.empty) {
            setProducts(SEED_PRODUCTS);
          } else {
            setProducts(snap.docs.map((d) => d.data() as Product));
          }
        } catch {
          const local = readLS<Product[]>(LS_PRODUCTS, []);
          setProducts(local.length ? local : SEED_PRODUCTS);
        }
      } else {
        const local = readLS<Product[]>(LS_PRODUCTS, []);
        if (local.length) {
          setProducts(local);
        } else {
          writeLS(LS_PRODUCTS, SEED_PRODUCTS);
          setProducts(SEED_PRODUCTS);
        }
      }
      if (active) setLoadingProducts(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Listen to Firebase Auth when configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      let role: UserRole = 'buyer';
      let name = fbUser.displayName || fbUser.email?.split('@')[0] || 'BYK Member';
      let phone = '';
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists()) {
            const data = snap.data() as AppUser;
            role = data.role || 'buyer';
            name = data.name || name;
            phone = data.phone || '';
          }
        } catch {
          // ignore
        }
      }
      const appUser: AppUser = {
        uid: fbUser.uid,
        name,
        email: fbUser.email || '',
        phone,
        role,
        createdAt: new Date().toISOString(),
        authProvider: fbUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'email',
      };
      setUser(appUser);
      writeLS(LS_USER, appUser);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    writeLS(LS_CART, cart);
  }, [cart]);

  useEffect(() => {
    writeLS(LS_ORDERS, orders);
  }, [orders]);

  const addProduct = async (product: Product) => {
    const next = [product, ...products];
    setProducts(next);
    writeLS(LS_PRODUCTS, next);
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', product.id), product);
    }
    showToast(`Product ${product.id} published to YuKart`);
  };

  const updateProduct = async (product: Product) => {
    const next = products.map((p) => (p.id === product.id ? product : p));
    setProducts(next);
    writeLS(LS_PRODUCTS, next);
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', product.id), product);
    }
    showToast(`Updated ${product.name}`);
  };

  const deleteProduct = async (productId: string) => {
    const next = products.filter((p) => p.id !== productId);
    setProducts(next);
    writeLS(LS_PRODUCTS, next);
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'products', productId));
    }
    showToast(`Removed product ${productId}`);
  };

  const registerUser = async ({
    name,
    email,
    phone,
    password,
    role,
  }: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
  }): Promise<AppUser> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (isFirebaseConfigured && auth && db) {
      const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      const newUser: AppUser = {
        uid: cred.user.uid,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        role,
        createdAt: new Date().toISOString(),
        authProvider: 'email',
      };
      await setDoc(doc(db, 'users', cred.user.uid), newUser);
      setUser(newUser);
      writeLS(LS_USER, newUser);
      showToast(`Welcome to YuKart, ${newUser.name}!`);
      return newUser;
    }

    const users = readLS<LocalUserRecord[]>(LS_USERS, []);
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const newUser: LocalUserRecord = {
      uid: `usr_${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role,
      password,
      createdAt: new Date().toISOString(),
      authProvider: 'email',
    };
    writeLS(LS_USERS, [...users, newUser]);
    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    writeLS(LS_USER, safeUser);
    showToast(`Account created! Welcome, ${safeUser.name}`);
    return safeUser;
  };

  const loginUser = async (email: string, password: string): Promise<AppUser> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (isFirebaseConfigured && auth) {
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      let profile: AppUser = {
        uid: cred.user.uid,
        name: cred.user.displayName || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        role: 'buyer',
        createdAt: new Date().toISOString(),
        authProvider: 'email',
      };
      if (db) {
        const snap = await getDoc(doc(db, 'users', cred.user.uid));
        if (snap.exists()) profile = snap.data() as AppUser;
      }
      setUser(profile);
      writeLS(LS_USER, profile);
      showToast(`Signed in as ${profile.name}`);
      return profile;
    }

    const users = readLS<LocalUserRecord[]>(LS_USERS, []);
    const found = users.find((u) => u.email === normalizedEmail && u.password === password);
    if (!found) {
      throw new Error('Invalid email or password. Try registering or use a Demo Login.');
    }
    const { password: _, ...safeUser } = found;
    setUser(safeUser);
    writeLS(LS_USER, safeUser);
    showToast(`Welcome back, ${safeUser.name}`);
    return safeUser;
  };

  const loginWithGoogle = async (role: UserRole = 'buyer'): Promise<AppUser> => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error(
        'Google Sign-In requires Firebase API keys in .env. Use Email Registration or Demo Login in local mode.'
      );
    }
    const cred = await signInWithPopup(auth, googleProvider);
    const fbUser = cred.user;
    let profile: AppUser = {
      uid: fbUser.uid,
      name: fbUser.displayName || 'BYK Member',
      email: fbUser.email || '',
      role,
      createdAt: new Date().toISOString(),
      authProvider: 'google',
    };
    if (db) {
      const snap = await getDoc(doc(db, 'users', fbUser.uid));
      if (snap.exists()) {
        profile = snap.data() as AppUser;
      } else {
        await setDoc(doc(db, 'users', fbUser.uid), profile);
      }
    }
    setUser(profile);
    writeLS(LS_USER, profile);
    showToast(`Signed in with Google as ${profile.name}`);
    return profile;
  };

  const loginDemo = (role: UserRole) => {
    const demoUser: AppUser =
      role === 'seller'
        ? {
            uid: 'demo_seller_yukart',
            name: 'YuKart Store Owner',
            email: 'seller@yukart.in',
            phone: '+91 98765 43210',
            role: 'seller',
            createdAt: new Date().toISOString(),
            authProvider: 'demo',
          }
        : {
            uid: 'demo_buyer_yukart',
            name: 'Aarav Mehta',
            email: 'buyer@yukart.in',
            phone: '+91 98111 22334',
            role: 'buyer',
            createdAt: new Date().toISOString(),
            authProvider: 'demo',
          };
    setUser(demoUser);
    writeLS(LS_USER, demoUser);
    showToast(`Signed in as ${demoUser.name} (${role})`);
  };

  const logoutUser = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setUser(null);
    localStorage.removeItem(LS_USER);
    showToast('Signed out');
  };

  const addToCart = (product: Product, size: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id && i.size === size);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [...prev, { product, size, quantity }];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const updateCartQty = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.size === size ? { ...i, quantity } : i
      )
    );
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prev) => prev.filter((i) => !(i.product.id === productId && i.size === size)));
  };

  const clearCart = () => setCart([]);

  const placeOrder = async ({
    shippingAddress,
    paymentMethod,
    upiId,
    transactionId,
  }: {
    shippingAddress: ShippingAddress;
    paymentMethod: PaymentMethod;
    upiId?: string;
    transactionId: string;
  }): Promise<Order> => {
    const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const totalMrp = cart.reduce((sum, i) => sum + i.product.mrp * i.quantity, 0);
    const shippingFee = subtotal >= 1999 || subtotal === 0 ? 0 : 99;

    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      userId: user?.uid || 'guest',
      userName: user?.name || shippingAddress.fullName,
      userEmail: user?.email || '',
      items: cart.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        image: i.product.images[0] || '',
        size: i.size,
        quantity: i.quantity,
        unitPrice: i.product.price,
        mrp: i.product.mrp,
      })),
      subtotal,
      totalSavings: Math.max(0, totalMrp - subtotal),
      shippingFee,
      totalAmount: subtotal + shippingFee,
      shippingAddress,
      paymentMethod,
      upiId,
      transactionId,
      paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'paid',
      orderStatus: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    writeLS(LS_ORDERS, nextOrders);
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'orders', newOrder.id), newOrder);
    }
    clearCart();
    showToast(`Order ${newOrder.id} confirmed!`);
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, status: Order['orderStatus']) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o));
    setOrders(next);
    writeLS(LS_ORDERS, next);
    if (isFirebaseConfigured && db) {
      const target = next.find((o) => o.id === orderId);
      if (target) await setDoc(doc(db, 'orders', orderId), target);
    }
    showToast(`Order ${orderId} marked as ${status}`);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        loadingProducts,
        user,
        cart,
        orders,
        cartOpen,
        setCartOpen,
        toast,
        showToast,
        addProduct,
        updateProduct,
        deleteProduct,
        registerUser,
        loginUser,
        loginWithGoogle,
        loginDemo,
        logoutUser,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
