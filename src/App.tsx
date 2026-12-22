import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  signOutUser,
  testConnection,
  toDate,
} from './lib/firebase';
import { STARTER_CATALOG } from './data/starterCatalog';
import { t } from './lib/i18n';
import type {
  ActiveTab,
  CartItem,
  Language,
  LoginIntent,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  UserProfile,
} from './types/store';
import { Header, MobileBottomNav } from './components/Header';
import { Storefront } from './components/Storefront';
import { CartDrawer } from './components/CartDrawer';
import { OrdersView, TrackOrderView } from './components/OrdersAndTracking';
import { AdminPanel } from './components/AdminPanel';
import { LoginModal } from './components/LoginModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AccountView } from './components/AccountView';
import { OfflineIndicator } from './components/PWAControls';
import { BrandLogo } from './components/BrandLogo';
import { ErrorBoundary } from './components/ErrorBoundary';

const CART_STORAGE_KEY = 'aks_cart_v1';
const LANG_STORAGE_KEY = 'aks_lang_v1';

function loadLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'hi';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [products, setProducts] = useState<Product[]>(STARTER_CATALOG);
  const [usingStarterCatalog, setUsingStarterCatalog] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadLocalCart);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginIntent, setLoginIntent] = useState<LoginIntent>('customer');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [trackQuery, setTrackQuery] = useState('');
  const [toast, setToast] = useState('');

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((prev) => (prev === text ? '' : prev)), 2600);
  }, []);

  const handleToggleLang = useCallback(
    (next: Language) => {
      setLang(next);
      localStorage.setItem(LANG_STORAGE_KEY, next);
      document.documentElement.lang = next;
      if (user && profile) {
        updateDoc(doc(db, 'users', user.uid), {
          language: next,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    },
    [user, profile]
  );

  // Startup connection check
  useEffect(() => {
    void testConnection();
  }, []);

  // Load public product catalog once on mount
  const fetchProducts = useCallback(async () => {
    try {
      const q = query(collection(db, 'products'), limit(100));
      const snap = await getDocs(q);
      if (snap.empty) {
        setProducts(STARTER_CATALOG);
        setUsingStarterCatalog(true);
      } else {
        const loaded: Product[] = snap.docs.map((d) => ({
          ...(d.data() as Product),
          id: d.id,
        }));
        setProducts(loaded);
        setUsingStarterCatalog(false);
      }
    } catch (error) {
      console.error('Could not load products from Firestore:', error);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  // Auth state subscription
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setProfile(null);
        setOrders([]);
        setAuthReady(true);
        return;
      }

      // Check admin role securely via verified email or /admins/{uid}
      let adminStatus =
        currentUser.emailVerified && currentUser.email === PRIMARY_ADMIN_EMAIL;
      if (!adminStatus) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          adminStatus = adminDoc.exists();
        } catch {
          adminStatus = false;
        }
      }
      setIsAdmin(adminStatus);

      // Load or create user profile
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
        } else if (currentUser.email && currentUser.emailVerified) {
          const newProfile: UserProfile = {
            uid: currentUser.uid,
            displayName: (currentUser.displayName || 'Kisan').slice(0, 100),
            email: currentUser.email,
            phone: '',
            address: '',
            district: '',
            state: 'Uttar Pradesh',
            pincode: '',
            role: 'customer',
            language: lang,
          };
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        }
      } catch (err) {
        console.error('Profile load error:', err);
      }

      // Load persisted cart items from Firestore and merge with local cart
      try {
        const cartSnap = await getDocs(
          query(collection(db, 'users', currentUser.uid, 'cart'), limit(50))
        );
        if (!cartSnap.empty) {
          const remoteItems: CartItem[] = cartSnap.docs.map((d) => d.data() as CartItem);
          setCartItems((localPrev) => {
            const map = new Map<string, CartItem>();
            remoteItems.forEach((it) => map.set(it.productId, it));
            localPrev.forEach((it) => {
              if (!map.has(it.productId)) map.set(it.productId, it);
            });
            const merged = Array.from(map.values());
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      } catch (err) {
        console.error('Cart load error:', err);
      }

      setAuthReady(true);
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist local cart changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Live Orders subscription (strictly gated on authReady & user, scoped properly)
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }

    setOrdersLoading(true);
    const ordersPath = 'orders';
    const ordersQuery = isAdmin
      ? query(collection(db, ordersPath), limit(100))
      : query(collection(db, ordersPath), where('userId', '==', user.uid), limit(50));

    const unsub = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const rows: Order[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Order, 'id'>),
          id: d.id,
        }));
        rows.sort((a, b) => {
          const ta = toDate(a.createdAt)?.getTime() || 0;
          const tb = toDate(b.createdAt)?.getTime() || 0;
          return tb - ta;
        });
        setOrders(rows);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );

    return unsub;
  }, [authReady, user, isAdmin]);

  const handleAddToCart = useCallback(
    async (product: Product, qty: number) => {
      const nextItem: CartItem = {
        productId: product.id,
        nameHi: product.nameHi,
        nameEn: product.nameEn,
        category: product.category,
        unit: product.unit,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: qty,
      };

      let finalQty = qty;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          finalQty = Math.min(99, existing.quantity + qty);
          return prev.map((i) =>
            i.productId === product.id ? { ...i, quantity: finalQty, price: product.price } : i
          );
        }
        return [...prev, nextItem];
      });

      showToast(
        lang === 'hi'
          ? `${product.nameHi} कार्ट में जोड़ा गया`
          : `Added ${product.nameEn} to cart`
      );

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'cart', product.id), {
            ...nextItem,
            quantity: finalQty,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.error('Cart sync error:', err);
        }
      }
    },
    [lang, showToast, user]
  );

  const handleUpdateCartQty = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setCartItems((prev) => prev.filter((i) => i.productId !== productId));
        if (user) {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', productId)).catch(() => {});
        }
        return;
      }
      const clamped = Math.min(99, quantity);
      setCartItems((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: clamped } : i))
      );
      if (user) {
        await updateDoc(doc(db, 'users', user.uid, 'cart', productId), {
          quantity: clamped,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    },
    [user]
  );

  const handleRemoveCartItem = useCallback(
    async (productId: string) => {
      setCartItems((prev) => prev.filter((i) => i.productId !== productId));
      if (user) {
        await deleteDoc(doc(db, 'users', user.uid, 'cart', productId)).catch(() => {});
      }
    },
    [user]
  );

  const handlePlaceOrder = useCallback(
    async (payload: {
      customerName: string;
      phone: string;
      address: string;
      district: string;
      state: string;
      pincode: string;
      paymentMethod: PaymentMethod;
      paymentRef: string;
      subtotal: number;
      deliveryFee: number;
      totalAmount: number;
      estimatedDelivery: string;
    }): Promise<Order> => {
      if (!user || !user.email) {
        throw new Error('Authentication required');
      }
      const orderId = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const orderCode = `AKS-${new Date().getFullYear()}-${String(
        Math.floor(1000 + Math.random() * 9000)
      )}`;
      const paymentStatus: PaymentStatus =
        payload.paymentMethod === 'COD' ? 'PENDING_COD' : 'PAID';

      const orderData = {
        orderCode,
        userId: user.uid,
        customerName: payload.customerName,
        customerEmail: user.email,
        phone: payload.phone,
        address: payload.address,
        district: payload.district,
        state: payload.state,
        pincode: payload.pincode,
        items: cartItems.slice(0, 25).map((item) => ({
          productId: item.productId,
          nameHi: item.nameHi,
          nameEn: item.nameEn,
          unit: item.unit,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl,
        })),
        subtotal: payload.subtotal,
        deliveryFee: payload.deliveryFee,
        totalAmount: payload.totalAmount,
        paymentMethod: payload.paymentMethod,
        paymentStatus,
        paymentRef: payload.paymentRef,
        status: 'placed' as OrderStatus,
        courierName: '',
        trackingNumber: '',
        estimatedDelivery: payload.estimatedDelivery,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'orders', orderId), orderData);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
      }

      // Save customer default address for future orders
      updateDoc(doc(db, 'users', user.uid), {
        displayName: payload.customerName,
        phone: payload.phone,
        address: payload.address,
        district: payload.district,
        state: payload.state,
        pincode: payload.pincode,
        updatedAt: serverTimestamp(),
      }).catch(() => {});

      // Clear cart locally & in Firestore
      const itemsToDelete = [...cartItems];
      setCartItems([]);
      localStorage.removeItem(CART_STORAGE_KEY);
      for (const item of itemsToDelete) {
        deleteDoc(doc(db, 'users', user.uid, 'cart', item.productId)).catch(() => {});
      }

      return {
        ...orderData,
        id: orderId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    },
    [cartItems, user]
  );

  const handleCancelOrder = useCallback(async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  }, []);

  const handleSeedStarterCatalog = useCallback(async () => {
    try {
      const batch = writeBatch(db);
      for (const item of STARTER_CATALOG) {
        batch.set(doc(db, 'products', item.id), {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await fetchProducts();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [fetchProducts]);

  const handleSaveProduct = useCallback(
    async (product: Omit<Product, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const ref = doc(db, 'products', product.id);
      try {
        if (isNew || usingStarterCatalog) {
          await setDoc(ref, {
            ...product,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(ref, {
            nameHi: product.nameHi,
            nameEn: product.nameEn,
            category: product.category,
            brand: product.brand,
            unit: product.unit,
            price: product.price,
            mrp: product.mrp,
            stock: product.stock,
            inStock: product.inStock,
            imageUrl: product.imageUrl,
            descriptionHi: product.descriptionHi,
            descriptionEn: product.descriptionEn,
            usageHi: product.usageHi || '',
            usageEn: product.usageEn || '',
            featured: product.featured,
            updatedAt: serverTimestamp(),
          });
        }
        await fetchProducts();
      } catch (error) {
        handleFirestoreError(
          error,
          isNew ? OperationType.CREATE : OperationType.UPDATE,
          `products/${product.id}`
        );
      }
    },
    [fetchProducts, usingStarterCatalog]
  );

  const handleDeleteProduct = useCallback(
    async (productId: string) => {
      try {
        await deleteDoc(doc(db, 'products', productId));
        await fetchProducts();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
      }
    },
    [fetchProducts]
  );

  const handleUpdateOrder = useCallback(
    async (
      orderId: string,
      updates: {
        status: OrderStatus;
        paymentStatus: PaymentStatus;
        courierName: string;
        trackingNumber: string;
        estimatedDelivery: string;
      }
    ) => {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    []
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const copy = t(lang);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAF8] text-[#12261C]">
        <Header
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          lang={lang}
        />

        <main className="flex-1">
          {activeTab === 'home' && (
            <Storefront
              products={products}
              cartItems={cartItems}
              lang={lang}
              isSignedIn={!!user}
              isAdmin={isAdmin}
              userName={profile?.displayName || user?.displayName || user?.email}
              onToggleLang={handleToggleLang}
              onOpenLogin={(intent) => {
                setLoginIntent(intent);
                setLoginOpen(true);
              }}
              onSignOut={() => void signOutUser()}
              onAddToCart={(p, qty) => void handleAddToCart(p, qty)}
              onSelectProduct={setSelectedProduct}
              onGoToTrack={() => setActiveTab('track')}
              onGoToAdmin={() => setActiveTab('admin')}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              lang={lang}
              isSignedIn={!!user}
              loading={ordersLoading}
              onLogin={() => {
                setLoginIntent('customer');
                setLoginOpen(true);
              }}
              onCancelOrder={handleCancelOrder}
              onSelectTrack={(code) => {
                setTrackQuery(code);
                setActiveTab('track');
              }}
            />
          )}

          {activeTab === 'track' && (
            <TrackOrderView
              orders={orders}
              initialQuery={trackQuery}
              lang={lang}
              isSignedIn={!!user}
              onLogin={() => {
                setLoginIntent('customer');
                setLoginOpen(true);
              }}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPanel
              isAdmin={isAdmin}
              isSignedIn={!!user}
              userEmail={user?.email}
              lang={lang}
              products={products}
              usingStarterCatalog={usingStarterCatalog}
              orders={orders}
              onOpenAdminLogin={() => {
                setLoginIntent('admin');
                setLoginOpen(true);
              }}
              onSeedStarterCatalog={handleSeedStarterCatalog}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrder={handleUpdateOrder}
            />
          )}

          {activeTab === 'account' && (
            <AccountView
              lang={lang}
              isSignedIn={!!user}
              isAdmin={isAdmin}
              userEmail={user?.email}
              profile={profile}
              onToggleLang={handleToggleLang}
              onOpenLogin={(intent) => {
                setLoginIntent(intent);
                setLoginOpen(true);
              }}
              onGoToAdmin={() => setActiveTab('admin')}
              onGoToOrders={() => setActiveTab('orders')}
              onSignOut={() => void signOutUser()}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="hidden md:block border-t border-[#E0E8E2] bg-white">
          <div className="mx-auto max-w-7xl px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <BrandLogo size="sm" />
              <p className="mt-2 text-xs text-[#546A5E] max-w-md">
                {copy.footerTagline}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs text-[#546A5E]">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="hover:text-[#1B6B3A]"
              >
                {copy.navShop}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="hover:text-[#1B6B3A]"
              >
                {copy.navOrders}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('track')}
                className="hover:text-[#1B6B3A]"
              >
                {copy.navTrack}
              </button>
              <span>© {new Date().getFullYear()} Apna Kisan Store</span>
            </div>
          </div>
        </footer>

        <MobileBottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          lang={lang}
        />

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          lang={lang}
          isSignedIn={!!user}
          profile={profile}
          onClose={() => setCartOpen(false)}
          onUpdateQty={(id, q) => void handleUpdateCartQty(id, q)}
          onRemoveItem={(id) => void handleRemoveCartItem(id)}
          onRequireLogin={() => {
            setLoginIntent('customer');
            setLoginOpen(true);
          }}
          onPlaceOrder={handlePlaceOrder}
          onGoToTrack={(code) => {
            setTrackQuery(code);
            setActiveTab('track');
          }}
        />

        <LoginModal
          open={loginOpen}
          initialIntent={loginIntent}
          lang={lang}
          isAdmin={isAdmin}
          userEmail={user?.email}
          onClose={() => setLoginOpen(false)}
          onSignedIn={(intent) => {
            if (intent === 'admin') {
              setActiveTab('admin');
            }
          }}
        />

        <ProductDetailModal
          product={selectedProduct}
          lang={lang}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(p, q) => void handleAddToCart(p, q)}
        />

        {toast && (
          <div
            role="status"
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-[#12261C] px-4 py-2.5 text-xs font-medium text-white shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}

        <OfflineIndicator lang={lang} />
      </div>
    </ErrorBoundary>
  );
}
