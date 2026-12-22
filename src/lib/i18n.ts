import type { CategoryId, Language, OrderStatus, PaymentMethod, PaymentStatus } from '../types/store';

export const CATEGORY_LIST: Array<{
  id: CategoryId;
  hi: string;
  en: string;
  shortHi: string;
  shortEn: string;
  image: string;
}> = [
  {
    id: 'seeds',
    hi: 'बीज',
    en: 'Seeds',
    shortHi: 'बीज',
    shortEn: 'Seeds',
    image: '/src/assets/images/cat_seeds_fertilizers_1797959289215.jpg',
  },
  {
    id: 'fertilizers',
    hi: 'खाद और उर्वरक',
    en: 'Fertilizers',
    shortHi: 'खाद / उर्वरक',
    shortEn: 'Fertilizers',
    image: '/src/assets/images/cat_seeds_fertilizers_1797959289215.jpg',
  },
  {
    id: 'pesticides',
    hi: 'कीटनाशक दवाइयाँ',
    en: 'Pesticides',
    shortHi: 'कीटनाशक',
    shortEn: 'Pesticides',
    image: '/src/assets/images/cat_pesticides_protection_1797959289474.jpg',
  },
  {
    id: 'tools',
    hi: 'खेती के औजार और मशीनें',
    en: 'Tools & Machinery',
    shortHi: 'औजार व मशीनें',
    shortEn: 'Farm Tools',
    image: '/src/assets/images/cat_tools_machinery_1797959286266.jpg',
  },
  {
    id: 'irrigation',
    hi: 'स्प्रे पंप और सिंचाई उपकरण',
    en: 'Sprayers & Irrigation',
    shortHi: 'स्प्रे पंप / सिंचाई',
    shortEn: 'Irrigation',
    image: '/src/assets/images/cat_sprayer_irrigation_1797959289918.jpg',
  },
  {
    id: 'livestock',
    hi: 'पशुपालन से जुड़ा सामान',
    en: 'Livestock Care',
    shortHi: 'पशुपालन',
    shortEn: 'Livestock',
    image: '/src/assets/images/cat_livestock_care_1797959289492.jpg',
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 79;

export function getDeliveryEstimateDays(state: string): { min: number; max: number } {
  const northCentral = ['Uttar Pradesh', 'Haryana', 'Punjab', 'Rajasthan', 'Madhya Pradesh', 'Delhi', 'Bihar', 'Uttarakhand'];
  const westSouth = ['Gujarat', 'Maharashtra', 'Karnataka', 'Telangana', 'Andhra Pradesh', 'Tamil Nadu', 'Kerala', 'Goa'];
  if (northCentral.includes(state)) return { min: 2, max: 4 };
  if (westSouth.includes(state)) return { min: 4, max: 6 };
  return { min: 5, max: 8 };
}

export function getCategoryLabel(id: CategoryId, lang: Language): string {
  const found = CATEGORY_LIST.find((c) => c.id === id);
  return found ? (lang === 'hi' ? found.hi : found.en) : id;
}

export function getOrderStatusLabel(status: OrderStatus, lang: Language): string {
  const labels: Record<OrderStatus, { hi: string; en: string }> = {
    placed: { hi: 'ऑर्डर प्राप्त', en: 'Order Placed' },
    confirmed: { hi: 'पुष्टि हो गई', en: 'Confirmed' },
    packed: { hi: 'पैक किया गया', en: 'Packed' },
    shipped: { hi: 'रास्ते में है', en: 'Shipped' },
    delivered: { hi: 'डिलीवर हो गया', en: 'Delivered' },
    cancelled: { hi: 'रद्द किया गया', en: 'Cancelled' },
  };
  return labels[status][lang];
}

export function getPaymentMethodLabel(method: PaymentMethod, lang: Language): string {
  const labels: Record<PaymentMethod, { hi: string; en: string }> = {
    COD: { hi: 'Cash on Delivery (नकद)', en: 'Cash on Delivery' },
    ONLINE_UPI: { hi: 'ऑनलाइन UPI', en: 'Online UPI' },
    ONLINE_CARD: { hi: 'ऑनलाइन कार्ड', en: 'Online Card' },
  };
  return labels[method][lang];
}

export function getPaymentStatusLabel(status: PaymentStatus, lang: Language): string {
  const labels: Record<PaymentStatus, { hi: string; en: string }> = {
    PENDING_COD: { hi: 'डिलीवरी पर देय', en: 'Pay on Delivery' },
    PAID: { hi: 'भुगतान पूर्ण', en: 'Paid' },
    REFUNDED: { hi: 'रिफंड किया गया', en: 'Refunded' },
  };
  return labels[status][lang];
}

export function t(lang: Language) {
  const isHi = lang === 'hi';
  return {
    brand: 'Apna Kisan Store',
    navShop: isHi ? 'दुकान' : 'Shop',
    navOrders: isHi ? 'ऑर्डर' : 'Orders',
    navTrack: isHi ? 'ट्रैक करें' : 'Track',
    navAdmin: isHi ? 'एडमिन' : 'Admin',
    navAccount: isHi ? 'खाता' : 'Account',
    cart: isHi ? 'कार्ट' : 'Cart',
    login: isHi ? 'लॉगिन' : 'Sign in',
    logout: isHi ? 'लॉगआउट' : 'Sign out',
    customerLogin: isHi ? 'ग्राहक लॉगिन' : 'Customer Login',
    shopkeeperLogin: isHi ? 'दुकानदार लॉगिन' : 'Shopkeeper Login',
    installApp: isHi ? 'ऐप इंस्टॉल करें' : 'Install App',
    offlineBanner: isHi ? 'ऑफ़लाइन मोड — सेव किया गया डेटा दिख रहा है।' : 'Offline mode — showing cached data.',
    heroTag: isHi ? 'पूरे भारत में डिलीवरी · कैश ऑन डिलीवरी उपलब्ध' : 'Pan-India Delivery · Cash on Delivery Available',
    heroTitle: isHi ? 'खेती का हर भरोसेमंद सामान अब सीधे आपके घर' : 'Every trusted farming supply delivered to your farm',
    heroSubtitle: isHi
      ? 'उच्च गुणवत्ता के बीज, खाद, कीटनाशक, कृषि औजार, स्प्रे पंप, सिंचाई और पशुपालन उत्पाद उचित कीमत पर।'
      : 'Quality seeds, fertilizers, pesticides, farm tools, spray pumps, irrigation kits, and livestock supplies at fair prices.',
    shopNow: isHi ? 'खरीददारी शुरू करें' : 'Shop Catalog',
    trackOrderBtn: isHi ? 'ऑर्डर ट्रैक करें' : 'Track Order',
    searchPlaceholder: isHi ? 'बीज, खाद, स्प्रे पंप या औजार खोजें...' : 'Search seeds, fertilizers, sprayers, or tools...',
    allCategories: isHi ? 'सभी सामान' : 'All Products',
    productsCount: (n: number) => (isHi ? `${n} उत्पाद उपलब्ध` : `${n} products available`),
    addToCart: isHi ? 'कार्ट में जोड़ें' : 'Add to Cart',
    inCart: isHi ? 'कार्ट में' : 'In Cart',
    outOfStock: isHi ? 'स्टॉक समाप्त' : 'Out of Stock',
    inStock: isHi ? 'उपलब्ध' : 'In Stock',
    mrp: isHi ? 'MRP' : 'MRP',
    save: isHi ? 'बचत' : 'Save',
    freeDeliveryNote: isHi ? '₹999 से ऊपर फ्री डिलीवरी' : 'Free delivery over ₹999',
    panIndiaNote: isHi ? '28 राज्यों में डिलीवरी' : 'Delivers to 28 states',
    codNote: isHi ? 'डिलीवरी पर नकद भुगतान' : 'Cash on Delivery',
    authenticNote: isHi ? 'असली और प्रमाणित सामान' : 'Certified genuine stock',
    viewDetails: isHi ? 'विवरण देखें' : 'Details',
    usageGuide: isHi ? 'उपयोग की जानकारी' : 'Usage Guide',
    emptySearch: isHi ? 'इस खोज के लिए कोई सामान नहीं मिला।' : 'No products matched your search.',
    resetFilters: isHi ? 'फ़िल्टर हटाएँ' : 'Clear filters',
    yourCart: isHi ? 'आपकी शॉपिंग कार्ट' : 'Your Shopping Cart',
    emptyCart: isHi ? 'आपकी कार्ट खाली है' : 'Your cart is empty',
    emptyCartDesc: isHi ? 'बीज, खाद, कीटनाशक या औजार चुनकर कार्ट में जोड़ें।' : 'Add seeds, fertilizers, tools, or livestock items to get started.',
    subtotal: isHi ? 'उप-योग' : 'Subtotal',
    deliveryFee: isHi ? 'डिलीवरी शुल्क' : 'Delivery Fee',
    free: isHi ? 'मुफ़्त' : 'Free',
    total: isHi ? 'कुल राशि' : 'Total Amount',
    proceedCheckout: isHi ? 'ऑर्डर पूरा करें' : 'Proceed to Checkout',
    checkoutTitle: isHi ? 'डिलीवरी पता और भुगतान' : 'Delivery & Payment',
    fullName: isHi ? 'पूरा नाम' : 'Full Name',
    mobileNumber: isHi ? 'मोबाइल नंबर (10 अंक)' : 'Mobile Number (10 digits)',
    streetAddress: isHi ? 'गाँव / गली / मकान पता' : 'Village / Street / House Address',
    district: isHi ? 'ज़िला / शहर' : 'District / City',
    state: isHi ? 'राज्य' : 'State',
    pincode: isHi ? 'पिन कोड (6 अंक)' : 'PIN Code (6 digits)',
    paymentMethod: isHi ? 'भुगतान का तरीका' : 'Payment Method',
    codLabel: isHi ? 'Cash on Delivery (डिलीवरी पर नकद)' : 'Cash on Delivery',
    codSub: isHi ? 'सामान मिलने पर घर पर भुगतान करें' : 'Pay cash when order arrives',
    upiLabel: isHi ? 'ऑनलाइन UPI भुगतान' : 'Online UPI Payment',
    upiSub: isHi ? 'PhonePe, GPay, Paytm या कोई भी UPI ID' : 'PhonePe, GPay, Paytm, or any UPI ID',
    cardLabel: isHi ? 'डेबिट / क्रेडिट कार्ड' : 'Debit / Credit Card',
    cardSub: isHi ? 'त्वरित सुरक्षित ऑनलाइन भुगतान' : 'Fast verified online payment',
    placeOrder: isHi ? 'ऑर्डर कन्फर्म करें' : 'Confirm Order',
    placingOrder: isHi ? 'ऑर्डर दर्ज हो रहा है...' : 'Placing order...',
    orderConfirmed: isHi ? 'ऑर्डर सफलतापूर्वक हो गया!' : 'Order Placed Successfully!',
    myOrders: isHi ? 'मेरे ऑर्डर' : 'My Orders',
    noOrders: isHi ? 'अभी तक कोई ऑर्डर नहीं है।' : 'No orders yet.',
    loginRequiredOrders: isHi ? 'अपने ऑर्डर देखने और ट्रैक करने के लिए कृपया ग्राहक लॉगिन करें।' : 'Please sign in as a customer to view and track your orders.',
    trackPlaceholder: isHi ? 'ऑर्डर कोड दर्ज करें (जैसे AKS-2026-1001)' : 'Enter Order Code (e.g. AKS-2026-1001)',
    trackBtn: isHi ? 'स्थिति देखें' : 'Check Status',
    cancelOrder: isHi ? 'ऑर्डर रद्द करें' : 'Cancel Order',
    adminTitle: isHi ? 'दुकानदार एडमिन पैनल' : 'Shopkeeper Admin Panel',
    adminProducts: isHi ? 'प्रोडक्ट और कीमतें' : 'Products & Prices',
    adminOrders: isHi ? 'ऑर्डर प्रबंधन' : 'Orders Management',
    addProduct: isHi ? 'नया प्रोडक्ट जोड़ें' : 'Add Product',
    seedCatalog: isHi ? 'शुरुआती 12 प्रोडक्ट लोड करें' : 'Load 12 Starter Products',
    edit: isHi ? 'बदलें' : 'Edit',
    delete: isHi ? 'हटाएँ' : 'Delete',
    saveBtn: isHi ? 'सेव करें' : 'Save',
    cancelBtn: isHi ? 'रद्द करें' : 'Cancel',
    footerTagline: isHi
      ? 'किसानों के लिए भरोसेमंद डिजिटल कृषि स्टोर — पूरे भारत में तेज़ और सुरक्षित डिलीवरी।'
      : 'Trusted digital agricultural store for Indian farmers with fast, reliable pan-India delivery.',
    demoPaymentNote: isHi
      ? 'डेमो ऑनलाइन भुगतान मोड: यह किसी असली बैंक खाते से पैसे नहीं काटता, लेकिन पूरा ऑर्डर और पेमेंट रिकॉर्ड डेटाबेस में सेव करता है।'
      : 'Demo online payment mode: no real money is charged, while the verified order and payment status are saved to the database.',
  };
}
