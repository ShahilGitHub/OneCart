'use client';
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Heart, ShoppingCart, X, ArrowRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import Rating from '@/components/ui/Rating';
import { addToCart } from '@/lib/features/cart/cartSlice';
import { toggleWishlist } from '@/lib/features/wishlist/wishlistSlice';
import {
    CURRENCY,
    formatPrice,
    getAverageRating,
    getBrandName,
    getDiscountPercent,
    getExactAverageRating,
} from '@/lib/utils';

export default function QuickViewModal({ product, onClose }) {
    const dispatch = useDispatch();
    const wishlistIds = useSelector((state) => state.wishlist.items);
    const cartItems = useSelector((state) => state.cart.cartItems);

    if (!product) return null;

    const brand = getBrandName(product);
    const discount = getDiscountPercent(product.mrp, product.price);
    const avgRating = getAverageRating(product.rating);
    const exactRating = getExactAverageRating(product.rating);
    const reviewCount = product.rating?.length || 0;
    const isWishlisted = wishlistIds.includes(product.id);
    const inCartQty = cartItems[product.id] || 0;
    const inStock = product.inStock !== false;

    const handleAddToCart = () => {
        if (!inStock) return;
        dispatch(addToCart({ productId: product.id }));
        toast.success(`${product.name} added to cart`);
    };

    const handleWishlist = () => {
        dispatch(toggleWishlist(product.id));
        toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    };

    return (
        <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-2xl w-full overflow-hidden grid grid-cols-1 sm:grid-cols-2 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close quick view"
                    className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition cursor-pointer"
                >
                    <X size={16} />
                </button>

                <div className="bg-[#F7F7F8] p-8 flex items-center justify-center min-h-[260px]">
                    <Image
                        src={product.images[0]}
                        alt={product.name}
                        width={400}
                        height={400}
                        className="max-h-56 w-auto object-contain mix-blend-multiply"
                    />
                </div>

                <div className="p-6 flex flex-col justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                            <span className="text-orange-600">{brand}</span>
                            <span>•</span>
                            <span>{product.category}</span>
                        </div>
                        <h3 className="text-lg font-bold text-zinc-900 mt-1.5 leading-snug">
                            {product.name}
                        </h3>

                        <div className="flex items-center gap-2 mt-2">
                            <Rating value={avgRating} />
                            <span className="text-xs font-semibold text-zinc-700">{exactRating}</span>
                            <span className="text-xs text-zinc-400">({reviewCount} reviews)</span>
                        </div>

                        <div className="flex items-baseline gap-2.5 mt-3.5">
                            <span className="text-2xl font-bold text-zinc-900">
                                {CURRENCY}{formatPrice(product.price)}
                            </span>
                            {discount > 0 && (
                                <>
                                    <span className="text-sm text-zinc-400 line-through">
                                        {CURRENCY}{formatPrice(product.mrp)}
                                    </span>
                                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                        {discount}% off
                                    </span>
                                </>
                            )}
                        </div>

                        <p className="text-xs text-zinc-500 mt-3 line-clamp-3 leading-relaxed">
                            {product.description}
                        </p>

                        <p className={`text-xs font-medium mt-3 ${inStock ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {inStock ? '● In Stock — Ready to ship' : '● Currently Out of Stock'}
                        </p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={!inStock}
                                onClick={handleAddToCart}
                                className="flex-1 inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-orange-500 disabled:bg-zinc-300 text-white text-xs font-semibold py-2.5 px-4 rounded-xl transition cursor-pointer"
                            >
                                {inCartQty > 0 ? <Check size={15} /> : <ShoppingCart size={15} />}
                                <span>{inCartQty > 0 ? `In Cart (${inCartQty}) — Add More` : 'Add to Cart'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleWishlist}
                                aria-label="Toggle wishlist"
                                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                                    isWishlisted
                                        ? 'border-red-200 bg-red-50 text-red-500'
                                        : 'border-zinc-200 text-zinc-500 hover:border-zinc-300'
                                }`}
                            >
                                <Heart size={16} className={isWishlisted ? 'fill-red-500' : ''} />
                            </button>
                        </div>
                        <Link
                            href={`/product/${product.id}`}
                            onClick={onClose}
                            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 py-1.5"
                        >
                            <span>View Full Product Details</span>
                            <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
