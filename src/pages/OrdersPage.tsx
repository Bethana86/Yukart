import React from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, ArrowRight, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const OrdersPage: React.FC = () => {
  const { orders, user } = useStore();

  const visibleOrders = user
    ? user.role === 'seller'
      ? orders
      : orders.filter((o) => o.userId === user.uid || o.userId === 'guest')
    : orders;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#0D0D10] sm:text-4xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-[#6B6257]">
            Track your YuKart purchases and UPI payment receipts.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D10] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#332E29]"
        >
          Shop More
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D1C7] bg-white p-14 text-center">
          <Package className="mx-auto h-10 w-10 text-[#8C8175]" />
          <h2 className="font-editorial mt-3 text-2xl font-semibold text-[#0D0D10]">
            No orders yet
          </h2>
          <p className="mt-1 text-sm text-[#6B6257]">
            Once you complete a checkout, your order details and UPI receipt will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className="overflow-hidden rounded-2xl border border-[#E6E0D6] bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2EFE9] bg-[#FAF8F5] px-6 py-4 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-mono font-bold text-[#0D0D10]">{order.id}</span>
                  <span className="text-[#6B6257]">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {order.orderStatus.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-[#574F46]">
                    <Smartphone className="h-3.5 w-3.5 text-[#FF5A36]" />
                    {order.paymentMethod.toUpperCase()} · Txn: {order.transactionId}
                  </span>
                  <span className="text-sm font-bold text-[#0D0D10]">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-14 rounded-lg border border-[#E6E0D6] object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#0D0D10]">{item.name}</p>
                        <p className="text-xs text-[#6B6257]">
                          {item.productId} · Size {item.size} · Qty {item.quantity}
                        </p>
                        <p className="text-xs font-bold text-[#0D0D10]">
                          ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 border-t border-[#F2EFE9] pt-3 text-xs text-[#6B6257]">
                  Delivering to: <strong className="text-[#0D0D10]">{order.shippingAddress.fullName}</strong>,{' '}
                  {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                  {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
