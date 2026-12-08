import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Flame } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useStore();
  const [hovered, setHovered] = useState(false);

  const primaryImg = product.images[0] || '';
  const secondaryImg = product.images[1] || primaryImg;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes[0] || 'M';
    addToCart(product, defaultSize, 1);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E5E5EC] bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0D0D10]/20 hover:shadow-xl"
    >
      {/* Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFEFF4]">
        <img
          src={hovered ? secondaryImg : primaryImg}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.offerPercent > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5A36] px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-sm">
              <Flame className="h-3 w-3 fill-white" />
              {product.offerPercent}% OFF
            </span>
          )}
          {product.images.length > 1 && (
            <span className="rounded-full bg-[#0D0D10]/70 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
              {product.images.length} pics
            </span>
          )}
        </div>

        {/* Quick add button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#C8F550] px-3.5 py-2 text-xs font-extrabold text-[#0D0D10] opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100 hover:bg-[#b8eb38]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          + Bag ({product.sizes[0] || 'M'})
        </button>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#717182]">
            <span>{product.category}</span>
            <span className="font-mono text-[10px]">{product.id}</span>
          </div>
          <h3 className="font-display mt-1 text-base font-bold text-[#0D0D10] line-clamp-1 group-hover:text-[#FF5A36]">
            {product.name}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1">
            {product.sizes.slice(0, 5).map((s) => (
              <span
                key={s}
                className="rounded-md bg-[#F4F4F8] px-1.5 py-0.5 text-[10px] font-semibold text-[#525260]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-baseline justify-between border-t border-[#F0F0F5] pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-[#0D0D10]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.offerPercent > 0 && (
              <span className="text-xs text-[#8E8E9E] line-through">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          {product.offerLabel && (
            <span className="rounded-full bg-[#0D0D10] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C8F550]">
              {product.offerLabel}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
