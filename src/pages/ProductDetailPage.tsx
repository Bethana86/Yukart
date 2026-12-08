import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  Zap,
  Tag,
  Check,
  ShieldCheck,
  Truck,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, addToCart, setCartOpen, user } = useStore();

  const product = products.find((p) => p.id === id);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product?.sizes[0] || 'M');
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#1A1816]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-[#6B6257]">
          The item you are looking for may have been removed.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1A1816] px-6 py-2.5 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Collection
        </Link>
      </div>
    );
  }

  const activeSize = product.sizes.includes(selectedSize)
    ? selectedSize
    : product.sizes[0] || 'M';

  const handleAddToBag = () => {
    addToCart(product, activeSize, quantity);
    setCartOpen(true);
  };

  const handleBuyNow = () => {
    addToCart(product, activeSize, quantity);
    if (!user) {
      navigate('/auth?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B6257] hover:text-[#1A1816]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Collection
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Multi-image Gallery */}
        <div className="lg:col-span-7">
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto sm:flex-col sm:overflow-visible">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      selectedImgIdx === idx
                        ? 'border-[#1A1816] shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main Image */}
            <div className="relative flex-1 overflow-hidden rounded-3xl border border-[#E5E5EC] bg-[#EFEFF4] aspect-[3/4]">
              <img
                src={product.images[selectedImgIdx] || product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {product.offerPercent > 0 && (
                <span className="absolute top-4 left-4 inline-flex items-center gap-1 rounded-full bg-[#FF5A36] px-3.5 py-1 text-xs font-extrabold text-white shadow-md">
                  <Tag className="h-3.5 w-3.5" />
                  {product.offerPercent}% OFF
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C8175]">
              <span>
                {product.brand} · {product.category}
              </span>
              <span className="rounded-full bg-[#F3EFE8] px-2.5 py-1 font-mono text-[11px] text-[#4A433C]">
                ID: {product.id}
              </span>
            </div>

            <h1 className="font-editorial mt-3 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
              {product.name}
            </h1>

            {product.color && (
              <p className="mt-1 text-xs text-[#6B6257]">
                Shade: <span className="font-medium text-[#1A1816]">{product.color}</span>
              </p>
            )}

            {/* Price & Offer */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-[#F2EFE9] py-4">
              <span className="text-3xl font-bold text-[#1A1816]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.offerPercent > 0 && (
                <>
                  <span className="text-base text-[#8C8175] line-through">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    Save ₹{(product.mrp - product.price).toLocaleString('en-IN')} (
                    {product.offerPercent}% OFF)
                  </span>
                </>
              )}
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#1A1816]">
                  Select Size
                </span>
                <span className="text-[#8C8175]">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((sz) => {
                  const active = activeSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-12 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                        active
                          ? 'border-[#1A1816] bg-[#1A1816] text-white shadow-xs'
                          : 'border-[#DDD6CB] bg-white text-[#1A1816] hover:border-[#1A1816]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-5 flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1816]">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-full border border-[#DDD6CB]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-1.5 text-sm font-bold text-[#1A1816]"
                >
                  −
                </button>
                <span className="px-3 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3.5 py-1.5 text-sm font-bold text-[#1A1816]"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex items-center justify-center gap-2 rounded-full border-2 border-[#0D0D10] bg-white py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#0D0D10] transition hover:bg-[#EFEFF4]"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Bag
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 rounded-full bg-[#0D0D10] py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#24242C]"
              >
                <Zap className="h-4 w-4 fill-[#C8F550] text-[#C8F550]" />
                Buy Now with UPI
              </button>
            </div>

            {/* Description */}
            <div className="mt-7 space-y-3 border-t border-[#F2EFE9] pt-5 text-sm text-[#574F46]">
              <p className="leading-relaxed">{product.description}</p>
              {product.fabricCare && (
                <p className="flex items-center gap-2 text-xs text-[#6B6257]">
                  <Check className="h-4 w-4 text-[#B5694B]" />
                  {product.fabricCare}
                </p>
              )}
            </div>

            {/* Trust badges */}
            <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F5] p-3 text-center text-[11px] text-[#574F46]">
              <div className="flex flex-col items-center gap-1">
                <Truck className="h-4 w-4 text-[#B5694B]" />
                <span>Fast Dispatch</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RefreshCw className="h-4 w-4 text-[#B5694B]" />
                <span>7-Day Exchange</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-[#B5694B]" />
                <span>Verified UPI</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
