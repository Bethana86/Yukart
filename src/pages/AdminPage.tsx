import React, { useMemo, useState } from 'react';
import {
  Upload,
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  ImagePlus,
  CheckCircle2,
  Cloud,
  Package,
  Tag,
  X,
  ArrowUp,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GOOGLE_PROJECT_ID, isFirebaseConfigured } from '../lib/firebase';
import { generateProductId, uploadProductImages } from '../lib/storageService';
import type { ClothingCategory, Order, Product } from '../types';

const ALL_CATEGORIES: ClothingCategory[] = [
  'Men',
  'Women',
  'Ethnic',
  'Streetwear',
  'Kids',
  'Accessories',
];

const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

export const AdminPage: React.FC = () => {
  const {
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'add' | 'inventory' | 'orders'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Auto Product ID
  const autoId = useMemo(
    () => generateProductId(products.map((p) => p.id)),
    [products]
  );

  const [productId, setProductId] = useState(autoId);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('Women');
  const [color, setColor] = useState('');
  const [description, setDescription] = useState('');
  const [fabricCare, setFabricCare] = useState('');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [customSize, setCustomSize] = useState('');
  const [mrp, setMrp] = useState<string>('2499');
  const [offerPercent, setOfferPercent] = useState<string>('20');
  const [offerLabel, setOfferLabel] = useState('FESTIVE20');
  const [stock, setStock] = useState<string>('25');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);

  const numericMrp = Math.max(0, Number(mrp) || 0);
  const numericOffer = Math.min(90, Math.max(0, Number(offerPercent) || 0));
  const calculatedPrice = Math.round(numericMrp * (1 - numericOffer / 100));

  const resetForm = (nextAutoId?: string) => {
    setEditingId(null);
    setProductId(nextAutoId || generateProductId(products.map((p) => p.id)));
    setName('');
    setCategory('Women');
    setColor('');
    setDescription('');
    setFabricCare('');
    setSizes(['S', 'M', 'L', 'XL']);
    setMrp('2499');
    setOfferPercent('20');
    setOfferLabel('FESTIVE20');
    setStock('25');
    setImages([]);
    setImageUrlInput('');
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const targetId = editingId || productId || autoId;
      const uploaded = await uploadProductImages(Array.from(files), targetId);
      setImages((prev) => [...prev, ...uploaded]);
      showToast(`Uploaded ${uploaded.length} image${uploaded.length > 1 ? 's' : ''}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput('');
  };

  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const addCustomSize = () => {
    const clean = customSize.trim().toUpperCase();
    if (!clean) return;
    if (!sizes.includes(clean)) setSizes((prev) => [...prev, clean]);
    setCustomSize('');
  };

  const makePrimaryImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const handleEditProduct = (p: Product) => {
    setEditingId(p.id);
    setProductId(p.id);
    setName(p.name);
    setCategory(p.category);
    setColor(p.color || '');
    setDescription(p.description);
    setFabricCare(p.fabricCare || '');
    setSizes(p.sizes);
    setMrp(String(p.mrp));
    setOfferPercent(String(p.offerPercent));
    setOfferLabel(p.offerLabel || '');
    setStock(String(p.stock));
    setImages(p.images);
    setActiveTab('add');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter a product name');
      return;
    }
    if (images.length === 0) {
      showToast('Please upload at least 1 product image');
      return;
    }
    if (sizes.length === 0) {
      showToast('Please select at least 1 size');
      return;
    }

    setSaving(true);
    const finalId = editingId || productId || autoId;
    const payload: Product = {
      id: finalId,
      name: name.trim(),
      brand: 'YuKart',
      category,
      color: color.trim() || undefined,
      description: description.trim() || `${name.trim()} by YuKart.`,
      fabricCare: fabricCare.trim() || undefined,
      sizes,
      mrp: numericMrp,
      offerPercent: numericOffer,
      offerLabel: offerLabel.trim() || undefined,
      price: calculatedPrice,
      images,
      stock: Math.max(0, Number(stock) || 0),
      featured: true,
      createdAt: editingId
        ? products.find((p) => p.id === editingId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      await updateProduct(payload);
    } else {
      await addProduct(payload);
    }

    setSaving(false);
    const nextIds = editingId ? products.map((p) => p.id) : [finalId, ...products.map((p) => p.id)];
    resetForm(generateProductId(nextIds));
    setActiveTab('inventory');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Google Project ID Badge */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D6] pb-6 md:flex-row md:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36]">
            YuKart · Seller Studio
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#0D0D10] sm:text-4xl">
            Product &amp; Order Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-[#DDD6CB] bg-white px-4 py-2 text-xs">
            <Cloud
              className={`h-4 w-4 ${isFirebaseConfigured ? 'text-emerald-600' : 'text-amber-600'}`}
            />
            <span className="text-[#6B6257]">Google Project ID:</span>
            <span className="font-mono font-bold text-[#0D0D10]">{GOOGLE_PROJECT_ID}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isFirebaseConfigured
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {isFirebaseConfigured ? 'Firebase Live' : 'Local Sandbox'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('add')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
            activeTab === 'add'
              ? 'bg-[#0D0D10] text-white'
              : 'border border-[#DDD6CB] bg-white text-[#4A433C]'
          }`}
        >
          <Plus className="h-4 w-4" />
          {editingId ? `Editing ${editingId}` : 'Add New Product'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
            activeTab === 'inventory'
              ? 'bg-[#0D0D10] text-white'
              : 'border border-[#DDD6CB] bg-white text-[#4A433C]'
          }`}
        >
          <Tag className="h-4 w-4" />
          Inventory ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
            activeTab === 'orders'
              ? 'bg-[#0D0D10] text-white'
              : 'border border-[#DDD6CB] bg-white text-[#4A433C]'
          }`}
        >
          <Package className="h-4 w-4" />
          Customer Orders ({orders.length})
        </button>
      </div>

      {/* TAB 1: ADD / EDIT PRODUCT */}
      {activeTab === 'add' && (
        <form
          onSubmit={handleSaveProduct}
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left: Multi-Image Upload */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#E6E0D6] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#0D0D10]">
                  Product Images
                </h2>
                <span className="text-xs text-[#8C8175]">Single or Multiple</span>
              </div>

              {/* Dropzone */}
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8D1C7] bg-[#FAF8F5] px-4 py-8 text-center transition hover:border-[#0D0D10]">
                <Upload className="h-8 w-8 text-[#FF5A36]" />
                <p className="mt-2 text-sm font-semibold text-[#0D0D10]">
                  {uploadingImages ? 'Processing images...' : 'Click to upload clothing photos'}
                </p>
                <p className="mt-1 text-xs text-[#8C8175]">
                  Select 1 or multiple JPG / PNG / WebP files
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>

              {/* Optional URL input */}
              <div className="mt-3 flex gap-2">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste an image URL..."
                  className="flex-1 rounded-xl border border-[#DDD6CB] px-3 py-2 text-xs focus:border-[#0D0D10] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#0D0D10] px-3 py-2 text-xs font-semibold text-[#0D0D10] hover:bg-[#0D0D10] hover:text-white"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>

              {/* Preview Grid */}
              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#E6E0D6] bg-[#F2EFE9]"
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 rounded bg-[#0D0D10]/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          Cover
                        </span>
                      )}
                      <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1 opacity-0 transition group-hover:opacity-100">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => makePrimaryImage(idx)}
                            className="rounded-lg bg-white/95 p-1 text-[#0D0D10] shadow"
                            title="Set as Cover"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="ml-auto rounded-lg bg-red-600 p-1 text-white shadow"
                          title="Remove"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E6E0D6] bg-white p-6 space-y-5">
              <h2 className="font-editorial text-2xl font-semibold text-[#0D0D10]">
                Product Details &amp; Pricing
              </h2>

              {/* Auto Product ID + Category */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Auto Product ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={productId}
                      readOnly
                      className="flex-1 rounded-xl border border-[#DDD6CB] bg-[#FAF8F5] px-3.5 py-2.5 font-mono text-xs font-bold text-[#0D0D10]"
                    />
                    {!editingId && (
                      <button
                        type="button"
                        onClick={() =>
                          setProductId(generateProductId([...products.map((p) => p.id), productId]))
                        }
                        className="rounded-xl border border-[#DDD6CB] px-3 text-[#4A433C] hover:border-[#0D0D10]"
                        title="Generate Next ID"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ClothingCategory)}
                    className="w-full rounded-xl border border-[#DDD6CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Name & Color */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Emerald Embroidered Anarkali"
                    className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Color / Shade
                  </label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="e.g. Emerald Green"
                    className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
              </div>

              {/* Sizes */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4A433C]">
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_SIZES.map((sz) => {
                    const active = sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-[#0D0D10] bg-[#0D0D10] text-white'
                            : 'border-[#DDD6CB] bg-white text-[#574F46]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customSize}
                      onChange={(e) => setCustomSize(e.target.value)}
                      placeholder="Custom (e.g. 32)"
                      className="w-28 rounded-xl border border-[#DDD6CB] px-2.5 py-1 text-xs focus:border-[#0D0D10] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addCustomSize}
                      className="rounded-xl border border-[#0D0D10] px-2.5 py-1 text-xs font-semibold text-[#0D0D10]"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Price, Offer %, Offer Label, Stock */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Price (MRP ₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    className="w-full rounded-xl border border-[#DDD6CB] px-3 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Offer (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={offerPercent}
                    onChange={(e) => setOfferPercent(e.target.value)}
                    className="w-full rounded-xl border border-[#DDD6CB] px-3 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Offer Tag
                  </label>
                  <input
                    type="text"
                    value={offerLabel}
                    onChange={(e) => setOfferLabel(e.target.value)}
                    placeholder="FESTIVE20"
                    className="w-full rounded-xl border border-[#DDD6CB] px-3 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-xl border border-[#DDD6CB] px-3 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Price Preview */}
              <div className="flex flex-wrap items-center justify-between rounded-xl bg-[#FAF8F5] px-4 py-3 text-xs">
                <span className="text-[#6B6257]">Final Buyer Selling Price:</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-[#0D0D10]">
                    ₹{calculatedPrice.toLocaleString('en-IN')}
                  </span>
                  {numericOffer > 0 && (
                    <span className="font-semibold text-emerald-700">
                      ({numericOffer}% OFF · Save ₹
                      {(numericMrp - calculatedPrice).toLocaleString('en-IN')})
                    </span>
                  )}
                </div>
              </div>

              {/* Description & Fabric */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the silhouette, fit, and occasion..."
                  className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A433C]">
                  Fabric &amp; Wash Care
                </label>
                <input
                  type="text"
                  value={fabricCare}
                  onChange={(e) => setFabricCare(e.target.value)}
                  placeholder="e.g. 100% Organic Cotton · Gentle cold wash"
                  className="w-full rounded-xl border border-[#DDD6CB] px-3.5 py-2.5 text-sm focus:border-[#0D0D10] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0D0D10] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#332E29] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#C8F550]" />
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Product'
                      : 'Publish to YuKart'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => resetForm()}
                    className="rounded-full border border-[#DDD6CB] px-6 py-3 text-xs font-semibold text-[#4A433C]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#E6E0D6] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6E0D6] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#6B6257]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Auto ID</th>
                  <th className="px-5 py-3.5">Sizes</th>
                  <th className="px-5 py-3.5">Price / Offer</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFE9]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-12 w-10 rounded-lg border border-[#E6E0D6] object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#0D0D10]">{p.name}</p>
                          <p className="text-[11px] text-[#8C8175]">
                            {p.category} · {p.images.length} photo(s)
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#4A433C]">
                      {p.id}
                    </td>
                    <td className="px-5 py-3.5 text-[#4A433C]">{p.sizes.join(', ')}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-[#0D0D10]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      {p.offerPercent > 0 && (
                        <span className="ml-1.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          {p.offerPercent}% OFF
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#0D0D10]">{p.stock}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(p)}
                          className="rounded-lg border border-[#DDD6CB] p-1.5 text-[#4A433C] hover:border-[#0D0D10] hover:text-[#0D0D10]"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D1C7] bg-white p-12 text-center text-sm text-[#6B6257]">
              No customer orders placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E0D6] bg-white p-5 text-xs"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-[#0D0D10]">{order.id}</p>
                  <p className="mt-0.5 text-[#6B6257]">
                    Buyer: <strong>{order.userName}</strong> · {order.paymentMethod.toUpperCase()}{' '}
                    {order.upiId ? `(${order.upiId})` : ''} · Txn: {order.transactionId}
                  </p>
                  <p className="mt-1 text-[#8C8175]">
                    {order.items.map((i) => `${i.name} (${i.size}) x${i.quantity}`).join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-bold text-[#0D0D10]">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <select
                    value={order.orderStatus}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value as Order['orderStatus'])
                    }
                    className="rounded-full border border-[#DDD6CB] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0D0D10]"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="packed">Packed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
