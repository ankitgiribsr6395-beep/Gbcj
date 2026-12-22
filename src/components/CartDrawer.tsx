import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  CartItem,
  Language,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types/store';
import {
  FREE_DELIVERY_THRESHOLD,
  INDIAN_STATES,
  STANDARD_DELIVERY_FEE,
  getDeliveryEstimateDays,
  t,
} from '../lib/i18n';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  lang: Language;
  isSignedIn: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onRequireLogin: () => void;
  onPlaceOrder: (payload: {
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
  }) => Promise<Order>;
  onGoToTrack: (orderCode: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  lang,
  isSignedIn,
  profile,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onRequireLogin,
  onPlaceOrder,
  onGoToTrack,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('Uttar Pradesh');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [upiId, setUpiId] = useState('kisan@upi');
  const [cardLast4, setCardLast4] = useState('4242');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  React.useEffect(() => {
    if (open) {
      setStep('cart');
      setFormError('');
      setCustomerName((prev) => prev || profile?.displayName || '');
      setPhone((prev) => prev || profile?.phone || '');
      setAddress((prev) => prev || profile?.address || '');
      setDistrict((prev) => prev || profile?.district || '');
      setStateName((prev) => profile?.state || prev || 'Uttar Pradesh');
      setPincode((prev) => prev || profile?.pincode || '');
    }
  }, [open, profile]);

  if (!open) return null;

  const copy = t(lang);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const totalAmount = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const estimate = getDeliveryEstimateDays(stateName);
  const estimatedDeliveryText =
    lang === 'hi'
      ? `${estimate.min}-${estimate.max} कार्यदिवस`
      : `${estimate.min}-${estimate.max} business days`;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!isSignedIn) {
      onRequireLogin();
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.replace(/\s+/g, '');
    const cleanAddr = address.trim();
    const cleanDistrict = district.trim();
    const cleanPin = pincode.trim();

    if (cleanName.length < 2) {
      setFormError(lang === 'hi' ? 'कृपया पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (!/^[0-9+\-]{10,15}$/.test(cleanPhone)) {
      setFormError(
        lang === 'hi'
          ? 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    if (cleanAddr.length < 5) {
      setFormError(
        lang === 'hi'
          ? 'कृपया पूरा गाँव / गली पता दर्ज करें।'
          : 'Please enter your full delivery address.'
      );
      return;
    }
    if (cleanDistrict.length < 2) {
      setFormError(lang === 'hi' ? 'कृपया ज़िला / शहर दर्ज करें।' : 'Please enter district or city.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setFormError(
        lang === 'hi'
          ? 'कृपया सही 6 अंकों का भारतीय पिन कोड दर्ज करें।'
          : 'Please enter a valid 6-digit Indian PIN code.'
      );
      return;
    }
    if (paymentMethod === 'ONLINE_UPI' && !upiId.includes('@')) {
      setFormError(
        lang === 'hi'
          ? 'कृपया सही UPI ID दर्ज करें (जैसे name@upi)।'
          : 'Please enter a valid UPI ID (e.g. name@upi).'
      );
      return;
    }

    const paymentRef =
      paymentMethod === 'COD'
        ? ''
        : paymentMethod === 'ONLINE_UPI'
        ? `UPI-${Date.now().toString().slice(-8)}`
        : `CARD-${cardLast4.replace(/\D/g, '').slice(-4) || '0000'}-${Date.now().toString().slice(-6)}`;

    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddr,
        district: cleanDistrict,
        state: stateName,
        pincode: cleanPin,
        paymentMethod,
        paymentRef,
        subtotal,
        deliveryFee,
        totalAmount,
        estimatedDelivery: `${estimate.min}-${estimate.max} days`,
      });
      setConfirmedOrder(order);
      setStep('success');
    } catch (err) {
      console.error(err);
      setFormError(
        lang === 'hi'
          ? 'ऑर्डर दर्ज करने में समस्या आई। कृपया फिर से प्रयास करें।'
          : 'Could not place the order. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.yourCart}
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl border-l border-[#E0E8E2]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E0E8E2]">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="min-h-[40px] min-w-[40px] -ml-2 flex items-center justify-center text-[#546A5E] hover:text-[#12261C]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <h2 className="text-base sm:text-lg font-semibold text-[#12261C]">
              {step === 'cart'
                ? copy.yourCart
                : step === 'checkout'
                ? copy.checkoutTitle
                : copy.orderConfirmed}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#546A5E] hover:text-[#12261C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <ShoppingBag className="h-12 w-12 text-[#9EB3A5]" />
                  <h3 className="mt-4 text-base font-semibold text-[#12261C]">
                    {copy.emptyCart}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#546A5E] max-w-xs">
                    {copy.emptyCartDesc}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#E8F5EC] px-4 py-2.5 text-xs font-medium text-[#14532D] flex items-center gap-2">
                    <Truck className="h-4 w-4 shrink-0" />
                    {remainingForFree === 0
                      ? lang === 'hi'
                        ? 'बधाई हो! आपके इस ऑर्डर पर पूरे भारत में डिलीवरी बिल्कुल मुफ़्त है।'
                        : 'Congratulations! You unlocked FREE pan-India delivery.'
                      : lang === 'hi'
                      ? `मुफ़्त डिलीवरी के लिए ₹${remainingForFree.toLocaleString('en-IN')} का सामान और जोड़ें।`
                      : `Add ₹${remainingForFree.toLocaleString('en-IN')} more for FREE pan-India delivery.`}
                  </div>

                  {items.map((item) => {
                    const name = lang === 'hi' ? item.nameHi : item.nameEn;
                    return (
                      <div
                        key={item.productId}
                        className="flex gap-3.5 pb-4 border-b border-[#E0E8E2]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={name}
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 rounded-xl object-cover bg-[#EFF4F0] shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-sm font-semibold text-[#12261C] line-clamp-2">
                                {name}
                              </h4>
                              <p className="text-xs text-[#546A5E] mt-0.5">{item.unit}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.productId)}
                              aria-label="Remove item"
                              className="p-2 -m-1 text-[#546A5E] hover:text-red-700 min-h-[36px] min-w-[36px] flex items-center justify-center"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-lg border border-[#E0E8E2] bg-[#F8FAF8]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                                aria-label="Decrease"
                                className="h-9 w-9 flex items-center justify-center text-[#12261C] hover:bg-[#EFF4F0] rounded-l-lg"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-mono font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                                aria-label="Increase"
                                className="h-9 w-9 flex items-center justify-center text-[#12261C] hover:bg-[#EFF4F0] rounded-r-lg"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="text-sm font-mono font-semibold tabular-nums text-[#12261C]">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={(e) => void handleCheckoutSubmit(e)} className="space-y-4">
              {!isSignedIn && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
                  <p className="font-semibold">
                    {lang === 'hi'
                      ? 'ऑर्डर पूरा करने के लिए कृपया लॉगिन करें'
                      : 'Sign in required to place your order'}
                  </p>
                  <button
                    type="button"
                    onClick={onRequireLogin}
                    className="mt-2 inline-flex rounded-lg bg-[#1B6B3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14532D]"
                  >
                    {copy.customerLogin}
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#12261C] mb-1.5">
                  {copy.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  maxLength={120}
                  placeholder={lang === 'hi' ? 'जैसे: रमेश कुमार' : 'e.g. Ramesh Kumar'}
                  className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#12261C] focus:border-[#1B6B3A] focus:bg-white focus:outline-none min-h-[44px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1.5">
                    {copy.mobileNumber}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={15}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3.5 py-2.5 text-sm font-mono text-[#12261C] focus:border-[#1B6B3A] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1.5">
                    {copy.pincode}
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    placeholder="203001"
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3.5 py-2.5 text-sm font-mono text-[#12261C] focus:border-[#1B6B3A] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#12261C] mb-1.5">
                  {copy.streetAddress}
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  maxLength={350}
                  placeholder={
                    lang === 'hi'
                      ? 'गाँव / पोस्ट / मकान नंबर / नजदीकी पहचान'
                      : 'Village / Post / House No. / Landmark'
                  }
                  className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#12261C] focus:border-[#1B6B3A] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1.5">
                    {copy.district}
                  </label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    maxLength={100}
                    placeholder={lang === 'hi' ? 'जैसे: बुलंदशहर' : 'e.g. Bulandshahr'}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#12261C] focus:border-[#1B6B3A] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12261C] mb-1.5">
                    {copy.state}
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#12261C] focus:border-[#1B6B3A] focus:bg-white focus:outline-none min-h-[44px]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-xs text-[#1B6B3A] font-medium">
                {lang === 'hi'
                  ? `अनुमानित डिलीवरी (${stateName}): ${estimatedDeliveryText}`
                  : `Estimated delivery (${stateName}): ${estimatedDeliveryText}`}
              </p>

              {/* Payment Method */}
              <div className="pt-3 border-t border-[#E0E8E2]">
                <h3 className="text-sm font-semibold text-[#12261C] mb-3">
                  {copy.paymentMethod}
                </h3>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`w-full flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors min-h-[56px] ${
                      paymentMethod === 'COD'
                        ? 'border-[#1B6B3A] bg-[#E8F5EC]/60'
                        : 'border-[#E0E8E2] bg-white hover:bg-[#F8FAF8]'
                    }`}
                  >
                    <Truck className="h-5 w-5 text-[#1B6B3A] shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#12261C]">{copy.codLabel}</div>
                      <div className="text-xs text-[#546A5E]">{copy.codSub}</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ONLINE_UPI')}
                    className={`w-full flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors min-h-[56px] ${
                      paymentMethod === 'ONLINE_UPI'
                        ? 'border-[#1B6B3A] bg-[#E8F5EC]/60'
                        : 'border-[#E0E8E2] bg-white hover:bg-[#F8FAF8]'
                    }`}
                  >
                    <Smartphone className="h-5 w-5 text-[#1B6B3A] shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#12261C]">{copy.upiLabel}</div>
                      <div className="text-xs text-[#546A5E]">{copy.upiSub}</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ONLINE_CARD')}
                    className={`w-full flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors min-h-[56px] ${
                      paymentMethod === 'ONLINE_CARD'
                        ? 'border-[#1B6B3A] bg-[#E8F5EC]/60'
                        : 'border-[#E0E8E2] bg-white hover:bg-[#F8FAF8]'
                    }`}
                  >
                    <CreditCard className="h-5 w-5 text-[#1B6B3A] shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#12261C]">{copy.cardLabel}</div>
                      <div className="text-xs text-[#546A5E]">{copy.cardSub}</div>
                    </div>
                  </button>
                </div>

                {paymentMethod === 'ONLINE_UPI' && (
                  <div className="mt-3 rounded-xl bg-[#F8FAF8] border border-[#E0E8E2] p-3.5 space-y-2">
                    <label className="block text-xs font-semibold text-[#12261C]">
                      UPI ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okhdfcbank"
                      className="w-full rounded-lg border border-[#E0E8E2] bg-white px-3 py-2 text-sm font-mono focus:border-[#1B6B3A] focus:outline-none min-h-[42px]"
                    />
                    <p className="text-[11px] text-[#546A5E] leading-relaxed">
                      {copy.demoPaymentNote}
                    </p>
                  </div>
                )}

                {paymentMethod === 'ONLINE_CARD' && (
                  <div className="mt-3 rounded-xl bg-[#F8FAF8] border border-[#E0E8E2] p-3.5 space-y-2">
                    <label className="block text-xs font-semibold text-[#12261C]">
                      {lang === 'hi' ? 'कार्ड के अंतिम 4 अंक (डेमो संदर्भ)' : 'Card Last 4 Digits (Demo Ref)'}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      maxLength={4}
                      placeholder="4242"
                      className="w-full rounded-lg border border-[#E0E8E2] bg-white px-3 py-2 text-sm font-mono focus:border-[#1B6B3A] focus:outline-none min-h-[42px]"
                    />
                    <p className="text-[11px] text-[#546A5E] leading-relaxed">
                      {copy.demoPaymentNote}
                    </p>
                  </div>
                )}
              </div>

              {formError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
                  {formError}
                </div>
              )}
            </form>
          )}

          {step === 'success' && confirmedOrder && (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-[#1B6B3A]" />
              <h3 className="mt-4 text-xl font-bold text-[#12261C]">
                {copy.orderConfirmed}
              </h3>
              <p className="mt-2 text-sm text-[#546A5E]">
                {lang === 'hi'
                  ? 'आपका ऑर्डर सफलतापूर्वक दर्ज हो गया है।'
                  : 'Your order has been saved and is being prepared.'}
              </p>

              <div className="mt-6 rounded-2xl bg-[#F8FAF8] border border-[#E0E8E2] p-5 text-left space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#546A5E]">{lang === 'hi' ? 'ऑर्डर कोड' : 'Order Code'}</span>
                  <span className="font-mono font-semibold text-[#1B6B3A] tabular-nums">
                    {confirmedOrder.orderCode}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#546A5E]">{copy.total}</span>
                  <span className="font-mono font-semibold text-[#12261C] tabular-nums">
                    ₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#546A5E]">{copy.paymentMethod}</span>
                  <span className="font-medium text-[#12261C]">
                    {confirmedOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : confirmedOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#546A5E]">{lang === 'hi' ? 'अनुमानित डिलीवरी' : 'Est. Delivery'}</span>
                  <span className="font-medium text-[#12261C]">{confirmedOrder.estimatedDelivery}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToTrack(confirmedOrder.orderCode);
                }}
                className="mt-6 w-full rounded-xl bg-[#1B6B3A] py-3 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[48px]"
              >
                {copy.trackOrderBtn}
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals & Action */}
        {step !== 'success' && items.length > 0 && (
          <div className="border-t border-[#E0E8E2] bg-[#F8FAF8] px-5 py-4 pb-safe">
            <div className="space-y-1.5 text-sm mb-4">
              <div className="flex justify-between text-[#546A5E]">
                <span>{copy.subtotal}</span>
                <span className="font-mono tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#546A5E]">
                <span>{copy.deliveryFee}</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee === 0 ? copy.free : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#12261C] pt-1.5 border-t border-[#E0E8E2]">
                <span>{copy.total}</span>
                <span className="font-mono tabular-nums">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-xl bg-[#1B6B3A] py-3 text-sm font-semibold text-white hover:bg-[#14532D] active:scale-[0.98] transition-all min-h-[48px]"
              >
                {copy.proceedCheckout}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting || !isSignedIn}
                className="w-full rounded-xl bg-[#1B6B3A] py-3 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-50 transition-all min-h-[48px]"
              >
                {submitting ? copy.placingOrder : `${copy.placeOrder} · ₹${totalAmount.toLocaleString('en-IN')}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
