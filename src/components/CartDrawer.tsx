import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CartDrawer: React.FC = () => {
  const { cart, cartOpen, setCartOpen, updateCartQty, removeFromCart, user } = useStore();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const totalMrp = cart.reduce((sum, i) => sum + i.product.mrp * i.quantity, 0);
  const savings = Math.max(0, totalMrp - subtotal);
  const freeShippingThreshold = 1999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleCheckout = () => {
    setCartOpen(false);
    if (!user) {
      navigate('/auth?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F7F7FA] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E5EC] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#FF5A36]" />
            <h2 className="font-display text-xl font-bold text-[#0D0D10]">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-full p-2 text-[#6B6B7B] hover:bg-[#EFEFF4] hover:text-[#0D0D10]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length > 0 && (
          <div className="border-b border-[#E5E5EC] bg-[#0D0D10] px-6 py-3 text-xs text-white">
            {remainingForFreeShipping === 0 ? (
              <span className="font-bold text-[#C8F550]">
                ⚡ Unlocked FREE Express Shipping!
              </span>
            ) : (
              <span>
                Add <strong className="text-[#C8F550]">₹{remainingForFreeShipping.toLocaleString('en-IN')}</strong> more for{' '}
                <strong>FREE Express Shipping</strong>
              </span>
            )}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#C8F550] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-3xl bg-white p-5 shadow-xs">
                <ShoppingBag className="h-8 w-8 text-[#FF5A36]" />
              </div>
              <p className="font-display text-2xl font-bold text-[#0D0D10]">
                Your bag is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#6B6B7B]">
                Explore YuKart drops — streetwear, ethnic fusion, and everyday fits.
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-6 rounded-full bg-[#0D0D10] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#24242C]"
              >
                Explore Drops
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((item) => (
                <li
                  key={`${item.product.id}-${item.size}`}
                  className="flex gap-4 rounded-2xl border border-[#E5E5EC] bg-white p-3.5"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="h-24 w-20 rounded-xl object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#0D0D10] line-clamp-1">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id, item.size)}
                          className="text-[#8E8E9E] hover:text-[#FF5A36]"
                          title="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B6B7B]">
                        {item.product.id} · Size{' '}
                        <span className="font-bold text-[#0D0D10]">{item.size}</span>
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#E5E5EC] bg-[#F7F7FA]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.product.id, item.size, item.quantity - 1)
                          }
                          className="p-1.5 text-[#3F3F4A] hover:text-[#0D0D10]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#0D0D10]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.product.id, item.size, item.quantity + 1)
                          }
                          className="p-1.5 text-[#3F3F4A] hover:text-[#0D0D10]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-[#0D0D10]">
                          ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        {item.product.offerPercent > 0 && (
                          <span className="ml-1.5 text-xs text-[#8E8E9E] line-through">
                            ₹{(item.product.mrp * item.quantity).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E5E5EC] bg-white px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6B6B7B]">
                <span>Subtotal</span>
                <span className="font-bold text-[#0D0D10]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>Offer Savings</span>
                  <span>−₹{savings.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#0D0D10] py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#24242C]"
            >
              <span>{user ? 'Proceed to UPI Checkout' : 'Login & Checkout'}</span>
              <ArrowRight className="h-4 w-4 text-[#C8F550]" />
            </button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-[#717182]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              GPay, PhonePe, Paytm, BHIM UPI &amp; Cards Supported
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
