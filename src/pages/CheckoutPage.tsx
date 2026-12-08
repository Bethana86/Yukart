import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Smartphone,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MERCHANT_NAME, MERCHANT_UPI_ID } from '../lib/firebase';
import type { PaymentMethod } from '../types';

const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', suffix: '@okaxis' },
  { id: 'phonepe', name: 'PhonePe', suffix: '@ybl' },
  { id: 'paytm', name: 'Paytm', suffix: '@paytm' },
  { id: 'bhim', name: 'BHIM UPI', suffix: '@upi' },
];

export const CheckoutPage: React.FC = () => {
  const { cart, user, placeOrder, showToast } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiVerified, setUpiVerified] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const totalMrp = cart.reduce((sum, i) => sum + i.product.mrp * i.quantity, 0);
  const totalSavings = Math.max(0, totalMrp - subtotal);
  const shippingFee = subtotal >= 1999 || subtotal === 0 ? 0 : 99;
  const totalAmount = subtotal + shippingFee;

  const upiDeepLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: MERCHANT_UPI_ID,
      pn: MERCHANT_NAME,
      am: totalAmount.toFixed(2),
      cu: 'INR',
      tn: `YuKart Order`,
    });
    return `upi://pay?${params.toString()}`;
  }, [totalAmount]);

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#0D0D10]">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-[#6B6257]">
          Add clothing items to your bag before checking out.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0D0D10] px-6 py-3 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse Collection
        </Link>
      </div>
    );
  }

  const handleVerifyUpi = () => {
    if (!upiId.includes('@') || upiId.trim().length < 5) {
      setError('Enter a valid UPI ID (e.g. yourname@okaxis or 9876543210@ybl).');
      return;
    }
    setError('');
    setUpiVerified(true);
    showToast(`UPI ID ${upiId} verified`);
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(MERCHANT_UPI_ID);
    setCopiedUri(true);
    setTimeout(() => setCopiedUri(false), 2000);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !phone.trim() || !street.trim() || !city.trim() || !pincode.trim()) {
      setError('Please complete all delivery address fields.');
      return;
    }

    if (paymentMethod === 'upi' && upiId.trim() && !upiId.includes('@')) {
      setError('Please enter a valid UPI ID or scan the QR code.');
      return;
    }

    if (paymentMethod === 'card' && (cardNumber.replace(/\s/g, '').length < 12 || !cardExpiry || !cardCvv)) {
      setError('Please enter valid card details.');
      return;
    }

    setProcessing(true);
    // Simulate payment gateway confirmation
    await new Promise((r) => setTimeout(r, 1100));

    const txnPrefix =
      paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'CARD' : 'COD';
    const transactionId = `${txnPrefix}${Date.now().toString().slice(-8)}`;

    await placeOrder({
      shippingAddress: {
        fullName,
        phone,
        street,
        city,
        state: stateName,
        pincode,
      },
      paymentMethod,
      upiId: paymentMethod === 'upi' ? upiId || `${selectedUpiApp}@upi-qr` : undefined,
      transactionId,
    });

    setProcessing(false);
    navigate('/orders');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B6257] hover:text-[#0D0D10]"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
          <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#0D0D10] sm:text-4xl">
            Checkout &amp; UPI Payment
          </h1>
        </div>
        {!user && (
          <Link
            to="/auth?redirect=/checkout"
            className="rounded-full border border-[#0D0D10] px-4 py-2 text-xs font-semibold text-[#0D0D10] hover:bg-[#0D0D10] hover:text-white"
          >
            Sign in for faster checkout
          </Link>
        )}
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Shipping + Payment Gateway */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Delivery Address */}
          <div className="rounded-2xl border border-[#E6E0D6] bg-white p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#0D0D10]">
              1. Delivery Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Recipient name"
                  className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Street / House / Apartment
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House No, Street, Landmark"
                  className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Karnataka"
                    className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Pincode
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560001"
                    className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Payment Gateway */}
          <div className="rounded-2xl border border-[#E6E0D6] bg-white p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#0D0D10]">
              2. Payment Gateway
            </h2>

            {/* Method Selector */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-bold transition ${
                  paymentMethod === 'upi'
                    ? 'border-[#0D0D10] bg-[#0D0D10] text-white'
                    : 'border-[#DDD6CB] bg-[#FAF8F5] text-[#4A433C]'
                }`}
              >
                <Smartphone className="h-5 w-5" />
                <span>UPI / GPay</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-bold transition ${
                  paymentMethod === 'card'
                    ? 'border-[#0D0D10] bg-[#0D0D10] text-white'
                    : 'border-[#DDD6CB] bg-[#FAF8F5] text-[#4A433C]'
                }`}
              >
                <CreditCard className="h-5 w-5" />
                <span>Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-xs font-bold transition ${
                  paymentMethod === 'cod'
                    ? 'border-[#0D0D10] bg-[#0D0D10] text-white'
                    : 'border-[#DDD6CB] bg-[#FAF8F5] text-[#4A433C]'
                }`}
              >
                <Banknote className="h-5 w-5" />
                <span>Cash on Delivery</span>
              </button>
            </div>

            {/* UPI Panel */}
            {paymentMethod === 'upi' && (
              <div className="mt-5 rounded-2xl border border-[#E6E0D6] bg-[#FAF8F5] p-5">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  {/* Live Scannable UPI QR */}
                  <div className="flex flex-col items-center rounded-2xl border border-[#E6E0D6] bg-white p-4 shadow-xs">
                    <QRCodeSVG value={upiDeepLink} size={148} level="M" />
                    <span className="mt-2 text-[11px] font-bold uppercase tracking-wider text-[#0D0D10]">
                      Scan with any UPI App
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#6B6257] hover:text-[#0D0D10]"
                    >
                      {copiedUri ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" /> Copied {MERCHANT_UPI_ID}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> {MERCHANT_UPI_ID}
                        </>
                      )}
                    </button>
                  </div>

                  {/* UPI App & ID Entry */}
                  <div className="flex-1 space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-[#4A433C]">
                        Choose UPI App (Google Pay, PhonePe, Paytm, BHIM)
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {UPI_APPS.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setSelectedUpiApp(app.id);
                              if (!upiId) setUpiId(`buyer${app.suffix}`);
                              setUpiVerified(false);
                            }}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                              selectedUpiApp === app.id
                                ? 'border-[#0D0D10] bg-[#0D0D10] text-white'
                                : 'border-[#DDD6CB] bg-white text-[#4A433C]'
                            }`}
                          >
                            {app.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                        Or Enter Your UPI ID
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setUpiVerified(false);
                          }}
                          placeholder="yourname@okaxis"
                          className="flex-1 rounded-xl border border-[#DDD6CB] bg-white px-3.5 py-2 text-sm focus:border-[#0D0D10] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyUpi}
                          className="rounded-xl border border-[#0D0D10] bg-white px-4 py-2 text-xs font-bold text-[#0D0D10] hover:bg-[#0D0D10] hover:text-white"
                        >
                          {upiVerified ? 'Verified ✓' : 'Verify'}
                        </button>
                      </div>
                    </div>

                    <a
                      href={upiDeepLink}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5A36] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open UPI App Directly (Mobile)
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Card Panel */}
            {paymentMethod === 'card' && (
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#E6E0D6] bg-[#FAF8F5] p-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 •••• •••• 8910"
                    className="w-full rounded-xl border border-[#DDD6CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full rounded-xl border border-[#DDD6CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="123"
                    className="w-full rounded-xl border border-[#DDD6CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* COD Panel */}
            {paymentMethod === 'cod' && (
              <div className="mt-5 rounded-2xl border border-[#E6E0D6] bg-[#FAF8F5] p-5 text-xs text-[#574F46]">
                Pay in cash or via UPI QR to our delivery partner when your YuKart parcel
                arrives at your doorstep.
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E6E0D6] bg-white p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#0D0D10]">
              Order Summary
            </h2>

            <ul className="mt-4 divide-y divide-[#F2EFE9]">
              {cart.map((item) => (
                <li
                  key={`${item.product.id}-${item.size}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product.images[0]}
                      alt=""
                      className="h-14 w-12 rounded-lg border border-[#E6E0D6] object-cover"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#0D0D10] line-clamp-1">
                        {item.product.name}
                      </p>
                      <p className="text-[11px] text-[#8C8175]">
                        Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#0D0D10]">
                    ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[#E6E0D6] pt-4 text-sm">
              <div className="flex justify-between text-[#6B6257]">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Offer Discount</span>
                  <span>−₹{totalSavings.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B6257]">
                <span>Express Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between border-t border-[#E6E0D6] pt-3 text-base font-bold text-[#0D0D10]">
                <span>Total Payable</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#0D0D10] py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#332E29] disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4 text-[#C8F550]" />
              {processing
                ? 'Confirming Payment...'
                : paymentMethod === 'upi'
                  ? `Confirm UPI Payment · ₹${totalAmount.toLocaleString('en-IN')}`
                  : `Place Order · ₹${totalAmount.toLocaleString('en-IN')}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#8C8175]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              256-bit Encrypted · Powered by Google Firebase
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
