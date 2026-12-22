import React, { useState } from 'react';
import {
  Database,
  Edit3,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CategoryId,
  Language,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
} from '../types/store';
import {
  CATEGORY_LIST,
  getCategoryLabel,
  getOrderStatusLabel,
  getPaymentMethodLabel,
  t,
} from '../lib/i18n';
import { CATEGORY_IMAGES } from '../data/starterCatalog';

interface AdminPanelProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  userEmail?: string | null;
  lang: Language;
  products: Product[];
  usingStarterCatalog: boolean;
  orders: Order[];
  onOpenAdminLogin: () => void;
  onSeedStarterCatalog: () => Promise<void>;
  onSaveProduct: (product: Omit<Product, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrder: (
    orderId: string,
    updates: {
      status: OrderStatus;
      paymentStatus: PaymentStatus;
      courierName: string;
      trackingNumber: string;
      estimatedDelivery: string;
    }
  ) => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  nameHi: '',
  nameEn: '',
  category: 'seeds' as CategoryId,
  brand: '',
  unit: '',
  price: '',
  mrp: '',
  stock: '50',
  inStock: true,
  imageUrl: CATEGORY_IMAGES.seeds,
  descriptionHi: '',
  descriptionEn: '',
  usageHi: '',
  usageEn: '',
  featured: false,
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isAdmin,
  isSignedIn,
  userEmail,
  lang,
  products,
  usingStarterCatalog,
  orders,
  onOpenAdminLogin,
  onSeedStarterCatalog,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrder,
}) => {
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [showForm, setShowForm] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [orderDraft, setOrderDraft] = useState({
    status: 'confirmed' as OrderStatus,
    paymentStatus: 'PENDING_COD' as PaymentStatus,
    courierName: 'India Post / Kisan Express',
    trackingNumber: '',
    estimatedDelivery: '3-5 days',
  });
  const [message, setMessage] = useState('');

  const copy = t(lang);

  if (!isSignedIn || !isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-[#1B6B3A]" />
        <h1 className="mt-4 text-2xl font-bold text-[#12261C]">{copy.adminTitle}</h1>
        <p className="mt-2 text-sm text-[#546A5E] leading-relaxed">
          {!isSignedIn
            ? lang === 'hi'
              ? 'प्रोडक्ट, कीमत, स्टॉक और ऑर्डर मैनेज करने के लिए कृपया दुकानदार Google खाते से लॉगिन करें।'
              : 'Sign in with the authorized shopkeeper Google account to manage products, prices, and orders.'
            : lang === 'hi'
            ? `आप अभी ${userEmail} (ग्राहक खाता) से लॉगिन हैं। एडमिन पैनल केवल अधिकृत दुकानदार के लिए उपलब्ध है।`
            : `You are signed in as ${userEmail} (customer account). The Admin Panel is restricted to the authorized shopkeeper.`}
        </p>
        <button
          type="button"
          onClick={onOpenAdminLogin}
          className="mt-6 rounded-xl bg-[#1B6B3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[48px]"
        >
          {copy.shopkeeperLogin}
        </button>
      </section>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrdersCount = orders.filter((o) =>
    ['placed', 'confirmed', 'packed'].includes(o.status)
  ).length;

  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  const openAddForm = () => {
    setIsNew(true);
    setForm({
      ...EMPTY_FORM,
      id: `prod-${Date.now().toString(36)}`,
    });
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (p: Product) => {
    setIsNew(false);
    setForm({
      id: p.id,
      nameHi: p.nameHi,
      nameEn: p.nameEn,
      category: p.category,
      brand: p.brand,
      unit: p.unit,
      price: String(p.price),
      mrp: String(p.mrp),
      stock: String(p.stock),
      inStock: p.inStock,
      imageUrl: p.imageUrl,
      descriptionHi: p.descriptionHi,
      descriptionEn: p.descriptionEn,
      usageHi: p.usageHi || '',
      usageEn: p.usageEn || '',
      featured: p.featured,
    });
    setFormError('');
    setShowForm(true);
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const priceNum = Number(form.price);
    const mrpNum = Number(form.mrp || form.price);
    const stockNum = Number(form.stock || 0);
    const cleanId = form.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-');

    if (!cleanId || !form.nameHi.trim() || !form.nameEn.trim() || !form.brand.trim() || !form.unit.trim()) {
      setFormError(
        lang === 'hi'
          ? 'कृपया हिंदी नाम, अंग्रेजी नाम, ब्रांड और पैक साइज भरें।'
          : 'Please fill in Hindi name, English name, brand, and unit.'
      );
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError(lang === 'hi' ? 'सही कीमत दर्ज करें।' : 'Enter a valid selling price.');
      return;
    }
    if (!Number.isFinite(mrpNum) || mrpNum < priceNum) {
      setFormError(
        lang === 'hi'
          ? 'MRP कीमत बिक्री मूल्य से कम नहीं हो सकती।'
          : 'MRP cannot be lower than selling price.'
      );
      return;
    }

    setBusy(true);
    try {
      await onSaveProduct(
        {
          id: cleanId,
          nameHi: form.nameHi.trim().slice(0, 140),
          nameEn: form.nameEn.trim().slice(0, 140),
          category: form.category,
          brand: form.brand.trim().slice(0, 80),
          unit: form.unit.trim().slice(0, 60),
          price: Math.round(priceNum),
          mrp: Math.round(mrpNum),
          stock: Math.max(0, Math.round(stockNum)),
          inStock: form.inStock && stockNum > 0,
          imageUrl: form.imageUrl.trim() || CATEGORY_IMAGES[form.category],
          descriptionHi: form.descriptionHi.trim().slice(0, 1000),
          descriptionEn: form.descriptionEn.trim().slice(0, 1000),
          usageHi: form.usageHi.trim().slice(0, 400),
          usageEn: form.usageEn.trim().slice(0, 400),
          featured: form.featured,
        },
        isNew
      );
      setShowForm(false);
      setMessage(lang === 'hi' ? 'प्रोडक्ट सफलतापूर्वक सेव हो गया।' : 'Product saved successfully.');
    } catch (err) {
      console.error(err);
      setFormError(lang === 'hi' ? 'प्रोडक्ट सेव करने में त्रुटि आई।' : 'Failed to save product.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#12261C]">{copy.adminTitle}</h1>
          <p className="mt-1 text-xs sm:text-sm text-[#546A5E]">
            {lang === 'hi'
              ? `दुकानदार खाता: ${userEmail}`
              : `Signed in as shopkeeper: ${userEmail}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {usingStarterCatalog && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onSeedStarterCatalog();
                  setMessage(
                    lang === 'hi'
                      ? 'सभी 12 शुरुआती प्रोडक्ट डेटाबेस में सेव हो गए।'
                      : 'All 12 starter products saved to Firestore.'
                  );
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#1B6B3A]/30 bg-[#E8F5EC] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1B6B3A] hover:bg-[#d8eedf] disabled:opacity-50 min-h-[42px]"
            >
              <Database className="h-4 w-4" />
              {copy.seedCatalog}
            </button>
          )}
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B6B3A] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#14532D] min-h-[42px]"
          >
            <Plus className="h-4 w-4" />
            {copy.addProduct}
          </button>
        </div>
      </div>

      {message && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#E8F5EC] border border-[#1B6B3A]/25 px-4 py-2.5 text-xs font-medium text-[#14532D]">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage('')} className="p-1">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: lang === 'hi' ? 'कुल ऑर्डर' : 'Total Orders',
            value: String(orders.length),
          },
          {
            label: lang === 'hi' ? 'कुल बिक्री' : 'Total Sales',
            value: `₹${totalRevenue.toLocaleString('en-IN')}`,
          },
          {
            label: lang === 'hi' ? 'कुल प्रोडक्ट' : 'Products',
            value: String(products.length),
          },
          {
            label: lang === 'hi' ? 'भेजने बाकी' : 'Pending Dispatch',
            value: String(pendingOrdersCount),
          },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-white border border-[#E0E8E2] p-5">
            <div className="text-xs font-medium text-[#546A5E]">{kpi.label}</div>
            <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#12261C]">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="mt-6 inline-flex rounded-xl bg-[#EFF4F0] p-1">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold min-h-[40px] ${
            tab === 'products' ? 'bg-white text-[#1B6B3A] shadow-sm' : 'text-[#546A5E]'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          {copy.adminProducts}
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold min-h-[40px] ${
            tab === 'orders' ? 'bg-white text-[#1B6B3A] shadow-sm' : 'text-[#546A5E]'
          }`}
        >
          <Package className="h-4 w-4" />
          {copy.adminOrders} ({orders.length})
        </button>
      </div>

      {/* Products Table */}
      {tab === 'products' && (
        <div className="mt-5 rounded-2xl bg-white border border-[#E0E8E2] overflow-hidden">
          {usingStarterCatalog && (
            <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 text-xs text-amber-900">
              {lang === 'hi'
                ? 'अभी शुरुआती डेमो लिस्ट दिख रही है। बदलाव सेव करने के लिए ऊपर "शुरुआती 12 प्रोडक्ट लोड करें" दबाएँ या नया प्रोडक्ट जोड़ें।'
                : 'Currently viewing starter catalog. Click "Load 12 Starter Products" above or add a new product to sync Firestore.'}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E0E8E2] bg-[#F8FAF8] text-xs font-semibold text-[#546A5E]">
                  <th className="py-3 px-4">{lang === 'hi' ? 'प्रोडक्ट' : 'Product'}</th>
                  <th className="py-3 px-4">{lang === 'hi' ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3 px-4 text-right">{lang === 'hi' ? 'कीमत' : 'Price'}</th>
                  <th className="py-3 px-4 text-right">{lang === 'hi' ? 'स्टॉक' : 'Stock'}</th>
                  <th className="py-3 px-4 text-right">{lang === 'hi' ? 'कार्य' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4F0] text-sm">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAF8]/80">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <img
                          src={p.imageUrl}
                          alt={p.nameEn}
                          referrerPolicy="no-referrer"
                          className="h-11 w-11 rounded-lg object-cover bg-[#EFF4F0] shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-[#12261C]">
                            {lang === 'hi' ? p.nameHi : p.nameEn}
                          </div>
                          <div className="text-xs text-[#546A5E]">
                            {p.brand} · {p.unit}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#546A5E] whitespace-nowrap">
                      {getCategoryLabel(p.category, lang)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-[#12261C]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </div>
                      {p.mrp > p.price && (
                        <div className="text-[11px] text-[#546A5E] line-through">
                          ₹{p.mrp.toLocaleString('en-IN')}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className={p.stock > 0 && p.inStock ? 'text-[#1B6B3A]' : 'text-red-700'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E0E8E2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#12261C] hover:bg-[#EFF4F0] min-h-[34px]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          {copy.edit}
                        </button>
                        {!usingStarterCatalog && (
                          confirmDeleteId === p.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteProduct(p.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white min-h-[34px]"
                            >
                              {lang === 'hi' ? 'पक्का हटाएँ' : 'Confirm'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              aria-label="Delete"
                              className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50 min-h-[34px] min-w-[34px]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border min-h-[36px] ${
                    orderFilter === st
                      ? 'border-[#1B6B3A] bg-[#1B6B3A] text-white'
                      : 'border-[#E0E8E2] bg-white text-[#546A5E] hover:text-[#12261C]'
                  }`}
                >
                  {st === 'all' ? (lang === 'hi' ? 'सभी' : 'All') : getOrderStatusLabel(st, lang)}
                </button>
              )
            )}
          </div>

          <div className="space-y-3">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E0E8E2] p-10 text-center text-sm text-[#546A5E]">
                {lang === 'hi' ? 'इस श्रेणी में कोई ऑर्डर नहीं है।' : 'No orders found for this filter.'}
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-white border border-[#E0E8E2] p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#546A5E]">
                      <span className="font-mono font-semibold text-[#12261C] tabular-nums">
                        {order.orderCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#1B6B3A]">
                        {getOrderStatusLabel(order.status, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getPaymentMethodLabel(order.paymentMethod, lang)}</span>
                    </div>
                    <div className="text-sm font-semibold text-[#12261C]">
                      {order.customerName} · <span className="font-mono">{order.phone}</span>
                    </div>
                    <div className="text-xs text-[#546A5E]">
                      {order.address}, {order.district}, {order.state} - {order.pincode}
                    </div>
                    <div className="text-xs text-[#314A3D]">
                      {order.items.map((it) => `${it.nameEn} ×${it.quantity}`).join(', ')}
                    </div>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                    <div className="text-left lg:text-right">
                      <div className="text-lg font-mono font-bold tabular-nums text-[#12261C]">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-[#546A5E]">{order.paymentStatus}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOrder(order);
                        setOrderDraft({
                          status: order.status,
                          paymentStatus: order.paymentStatus,
                          courierName: order.courierName || 'India Post / Kisan Express',
                          trackingNumber: order.trackingNumber || '',
                          estimatedDelivery: order.estimatedDelivery || '3-5 days',
                        });
                      }}
                      className="rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D] min-h-[40px] whitespace-nowrap"
                    >
                      {lang === 'hi' ? 'अपडेट करें' : 'Update Order'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 p-0 md:p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-white border border-[#E0E8E2] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E0E8E2]">
              <h2 className="text-lg font-semibold text-[#12261C]">
                {isNew ? copy.addProduct : lang === 'hi' ? 'प्रोडक्ट अपडेट करें' : 'Edit Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#546A5E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveSubmit(e)} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'नाम (हिंदी में)' : 'Product Name (Hindi)'}
                  </label>
                  <input
                    required
                    value={form.nameHi}
                    onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'नाम (अंग्रेजी में)' : 'Product Name (English)'}
                  </label>
                  <input
                    required
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'श्रेणी' : 'Category'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const cat = e.target.value as CategoryId;
                      setForm({ ...form, category: cat, imageUrl: CATEGORY_IMAGES[cat] });
                    }}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                  >
                    {CATEGORY_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'hi' ? c.hi : c.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'ब्रांड' : 'Brand'}
                  </label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'पैक / मात्रा' : 'Unit / Pack'}
                  </label>
                  <input
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="5 kg"
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'बिक्री मूल्य (₹)' : 'Price (₹)'}
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm font-mono min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    MRP (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm font-mono min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'स्टॉक संख्या' : 'Stock Qty'}
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm font-mono min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'विवरण (हिंदी)' : 'Description (Hindi)'}
                  </label>
                  <textarea
                    rows={2}
                    value={form.descriptionHi}
                    onChange={(e) => setForm({ ...form, descriptionHi: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1">
                    {lang === 'hi' ? 'विवरण (अंग्रेजी)' : 'Description (English)'}
                  </label>
                  <textarea
                    rows={2}
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                    className="h-4 w-4 accent-[#1B6B3A]"
                  />
                  <span>{copy.inStock}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-[#1B6B3A]"
                  />
                  <span>{lang === 'hi' ? 'प्रमुख उत्पाद' : 'Featured'}</span>
                </label>
              </div>

              {formError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-[#E0E8E2] bg-white px-4 py-2.5 text-sm font-medium text-[#546A5E] min-h-[44px]"
                >
                  {copy.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-[#1B6B3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-50 min-h-[44px]"
                >
                  {busy ? '...' : copy.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Status Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#E0E8E2] shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E0E8E2]">
              <h2 className="text-base font-semibold text-[#12261C] font-mono">
                {editingOrder.orderCode}
              </h2>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#546A5E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#12261C] mb-1">
                  {lang === 'hi' ? 'ऑर्डर स्थिति' : 'Order Status'}
                </label>
                <select
                  value={orderDraft.status}
                  onChange={(e) =>
                    setOrderDraft({ ...orderDraft, status: e.target.value as OrderStatus })
                  }
                  className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                >
                  {(['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const).map(
                    (st) => (
                      <option key={st} value={st}>
                        {getOrderStatusLabel(st, lang)}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12261C] mb-1">
                  {lang === 'hi' ? 'भुगतान स्थिति' : 'Payment Status'}
                </label>
                <select
                  value={orderDraft.paymentStatus}
                  onChange={(e) =>
                    setOrderDraft({
                      ...orderDraft,
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                  className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                >
                  <option value="PENDING_COD">PENDING_COD</option>
                  <option value="PAID">PAID</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12261C] mb-1">
                  {lang === 'hi' ? 'कूरियर का नाम' : 'Courier Name'}
                </label>
                <input
                  value={orderDraft.courierName}
                  onChange={(e) => setOrderDraft({ ...orderDraft, courierName: e.target.value })}
                  className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12261C] mb-1">
                  {lang === 'hi' ? 'ट्रैकिंग नंबर' : 'Tracking Number'}
                </label>
                <input
                  value={orderDraft.trackingNumber}
                  onChange={(e) =>
                    setOrderDraft({ ...orderDraft, trackingNumber: e.target.value })
                  }
                  placeholder="IND123456789"
                  className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3 py-2.5 text-sm font-mono min-h-[42px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="rounded-xl border border-[#E0E8E2] px-4 py-2.5 text-sm text-[#546A5E] min-h-[44px]"
                >
                  {copy.cancelBtn}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await onUpdateOrder(editingOrder.id, orderDraft);
                      setEditingOrder(null);
                      setMessage(
                        lang === 'hi'
                          ? 'ऑर्डर स्थिति अपडेट हो गई।'
                          : 'Order status updated.'
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="rounded-xl bg-[#1B6B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[44px]"
                >
                  {copy.saveBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
