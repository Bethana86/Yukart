import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowRight, Sparkles, PlusCircle, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import type { ClothingCategory } from '../types';

const CATEGORIES: ('All' | ClothingCategory)[] = [
  'All',
  'Men',
  'Women',
  'Ethnic',
  'Streetwear',
  'Kids',
  'Accessories',
];

export const HomePage: React.FC = () => {
  const { products, loadingProducts } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ClothingCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'offer'>('newest');

  const filtered = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.offerLabel && p.offerLabel.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'offer') return b.offerPercent - a.offerPercent;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div>
      {/* Gen-Z + Universal Appeal Bento Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#0D0D10] text-white shadow-2xl">
          <div className="absolute inset-0 opacity-40">
            <img
              src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1800&q=80"
              alt="YuKart Fashion Drop"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="relative flex flex-col justify-between gap-8 p-8 sm:p-12 lg:flex-row lg:items-end lg:p-14">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8F550] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0D0D10]">
                  <Zap className="h-3.5 w-3.5 fill-[#0D0D10]" />
                  New Season Drop
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                  <Sparkles className="h-3 w-3 text-[#C8F550]" />
                  Gen-Z Street · Ethnic · Classics
                </span>
              </div>

              <h1 className="font-display mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                Dress Your <span className="text-[#C8F550]">Vibe.</span>{' '}
                <span className="text-[#FF5A36]">Own</span> the Feed.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4D4DF] sm:text-base">
                Fresh oversized streetwear, breezy handloom linens, and festive ethnicwear—built
                for Gen-Z trendsetters and timeless wardrobes alike. Checkout in seconds with UPI.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C8F550] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0D0D10] transition hover:bg-[#b8eb38]"
                >
                  Shop All Drops
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <PlusCircle className="h-4 w-4 text-[#C8F550]" />
                  Seller Studio
                </Link>
              </div>
            </div>

            {/* Bento Stats */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-md">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="font-display text-2xl font-bold text-[#C8F550] sm:text-3xl">
                  {products.length}+
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B8B8C8]">
                  Fresh Styles
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="font-display text-2xl font-bold text-[#FF5A36] sm:text-3xl">
                  30%
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B8B8C8]">
                  Max Offer
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="font-display text-2xl font-bold text-white sm:text-3xl">UPI</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B8B8C8]">
                  1-Tap Pay
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-4 border-b border-[#E5E5EC] pb-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#0D0D10] text-[#C8F550] shadow-xs'
                      : 'border border-[#E5E5EC] bg-white text-[#525260] hover:border-[#0D0D10] hover:text-[#0D0D10]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8E8E9E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drops, ID, offer..."
                className="w-full rounded-full border border-[#E5E5EC] bg-white py-2 pr-4 pl-10 text-xs font-medium text-[#0D0D10] placeholder-[#8E8E9E] focus:border-[#0D0D10] focus:outline-none sm:w-64"
              />
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#E5E5EC] bg-white px-3.5 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#717182]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-xs font-bold text-[#0D0D10] focus:outline-none"
              >
                <option value="newest">Newest Drops</option>
                <option value="offer">Biggest Offer %</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        {loadingProducts ? (
          <div className="grid grid-cols-1 gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="aspect-[3/4] animate-pulse rounded-3xl bg-[#E8E8F0]"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="my-16 rounded-3xl border border-dashed border-[#D5D5E0] bg-white p-12 text-center">
            <p className="font-display text-2xl font-bold text-[#0D0D10]">
              No matching fits found
            </p>
            <p className="mt-1 text-sm text-[#6B6B7B]">
              Try clearing your search or switching categories.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
