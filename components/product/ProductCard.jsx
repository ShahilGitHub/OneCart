'use client'
import { Eye, Heart, Minus, Plus, ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import Rating from '@/components/ui/Rating'
import QuickViewModal from './QuickViewModal'
import {
    CURRENCY,
    formatPrice,
    getAverageRating,
    getBrandName,
    getDiscountPercent,
    getExactAverageRating,
} from '@/lib/utils'
import { toggleWishlist } from '@/lib/features/wishlist/wishlistSlice'
import { addToCart, removeFromCart } from '@/lib/features/cart/cartSlice'

const ProductCard = ({ product, showWishlist = false, viewMode = 'grid' }) => {
    const dispatch = useDispatch()
    const [quickViewOpen, setQuickViewOpen] = useState(false)

    const wishlistIds = useSelector((state) => state.wishlist.items)
    const cartItems = useSelector((state) => state.cart.cartItems)

    const isWishlisted = wishlistIds.includes(product.id)
    const cartQty = cartItems[product.id] || 0
    const inStock = product.inStock !== false

    const rating = getAverageRating(product.rating)
    const exactRating = getExactAverageRating(product.rating)
    const reviewCount = product.rating?.length || 0
    const discount = getDiscountPercent(product.mrp, product.price)
    const brand = getBrandName(product)

    const handleWishlist = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(toggleWishlist(product.id))
        toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    }

    const handleQuickView = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setQuickViewOpen(true)
    }

    const handleAddToCart = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!inStock) return
        dispatch(addToCart({ productId: product.id }))
        toast.success('Added to cart')
    }

    const handleDecrementCart = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(removeFromCart({ productId: product.id }))
    }

    if (viewMode === 'list') {
        return (
            <>
                <Link
                    href={`/product/${product.id}`}
                    className='group bg-white border border-zinc-200/90 hover:border-orange-300 hover:shadow-md rounded-xl p-4 transition-all duration-200 flex flex-col sm:flex-row gap-5 items-stretch sm:items-center'
                >
                    <div className='relative bg-[#F7F7F8] w-full sm:w-44 h-40 rounded-lg flex items-center justify-center shrink-0 p-4 overflow-hidden'>
                        {discount > 0 && (
                            <span className='absolute top-2.5 left-2.5 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded'>
                                -{discount}%
                            </span>
                        )}
                        <Image
                            width={320}
                            height={320}
                            className='max-h-[88%] max-w-[88%] w-auto h-auto object-contain mix-blend-multiply group-hover:scale-105 transition duration-300'
                            src={product.images[0]}
                            alt={product.name}
                        />
                    </div>

                    <div className='flex-1 min-w-0'>
                        <div className='flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400'>
                            <span className='text-orange-600'>{brand}</span>
                            <span>•</span>
                            <span>{product.category}</span>
                            <span>•</span>
                            <span className={inStock ? 'text-emerald-600' : 'text-rose-500'}>
                                {inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                        </div>
                        <h3 className='text-base font-semibold text-zinc-900 mt-1 group-hover:text-orange-600 transition-colors'>
                            {product.name}
                        </h3>
                        <p className='text-xs text-zinc-500 mt-1 line-clamp-2 max-w-xl'>
                            {product.description}
                        </p>
                        <div className='flex items-center gap-1.5 mt-2'>
                            <Rating value={rating} />
                            <span className='text-xs font-semibold text-zinc-700'>{exactRating}</span>
                            <span className='text-xs text-zinc-400'>({reviewCount} reviews)</span>
                        </div>
                    </div>

                    <div className='flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 sm:pl-4 sm:border-l border-zinc-100'>
                        <div className='sm:text-right'>
                            <p className='text-lg font-bold text-zinc-900'>{CURRENCY}{formatPrice(product.price)}</p>
                            {discount > 0 && (
                                <p className='text-xs text-zinc-400 line-through'>{CURRENCY}{formatPrice(product.mrp)}</p>
                            )}
                        </div>
                        <div className='flex items-center gap-2'>
                            <button
                                type='button'
                                onClick={handleWishlist}
                                aria-label='Wishlist'
                                className={`p-2 rounded-lg border transition cursor-pointer ${
                                    isWishlisted ? 'border-red-200 bg-red-50 text-red-500' : 'border-zinc-200 text-zinc-400 hover:text-red-500'
                                }`}
                            >
                                <Heart size={15} className={isWishlisted ? 'fill-red-500' : ''} />
                            </button>
                            <button
                                type='button'
                                onClick={handleQuickView}
                                aria-label='Quick view'
                                className='p-2 rounded-lg border border-zinc-200 text-zinc-500 hover:text-zinc-900 transition cursor-pointer'
                            >
                                <Eye size={15} />
                            </button>
                            <button
                                type='button'
                                disabled={!inStock}
                                onClick={handleAddToCart}
                                className='inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-orange-500 disabled:bg-zinc-300 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer'
                            >
                                <ShoppingCart size={14} />
                                <span>{cartQty > 0 ? `In Cart (${cartQty})` : 'Add'}</span>
                            </button>
                        </div>
                    </div>
                </Link>
                {quickViewOpen && <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />}
            </>
        )
    }

    return (
        <>
            <Link
                href={`/product/${product.id}`}
                className='group bg-white border border-zinc-200/90 hover:border-orange-300 hover:shadow-md rounded-xl p-3.5 transition-all duration-200 flex flex-col justify-between'
            >
                <div>
                    <div className='flex items-center justify-between text-[11px] mb-2 px-0.5'>
                        <span className='font-semibold uppercase tracking-wider text-zinc-500 truncate'>
                            {brand} <span className='text-zinc-300'>•</span> <span className='font-medium text-zinc-400'>{product.category}</span>
                        </span>
                        {discount > 0 && (
                            <span className='bg-orange-50 text-orange-600 font-semibold px-2 py-0.5 rounded shrink-0'>
                                -{discount}%
                            </span>
                        )}
                    </div>

                    <div className='relative bg-[#F7F7F8] h-48 sm:h-52 rounded-lg flex items-center justify-center overflow-hidden p-5'>
                        <div className='absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10'>
                            <button
                                type='button'
                                onClick={handleWishlist}
                                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                                className={`bg-white p-1.5 rounded-full shadow-xs border border-zinc-100 transition cursor-pointer ${
                                    isWishlisted
                                        ? 'text-red-500 opacity-100'
                                        : showWishlist
                                            ? 'text-zinc-400 hover:text-red-500 opacity-100'
                                            : 'text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
                                }`}
                            >
                                <Heart size={14} className={isWishlisted ? 'fill-red-500' : ''} />
                            </button>
                            <button
                                type='button'
                                onClick={handleQuickView}
                                aria-label='Quick view'
                                className='bg-white p-1.5 rounded-full shadow-xs border border-zinc-100 text-zinc-500 hover:text-orange-600 opacity-0 group-hover:opacity-100 transition cursor-pointer'
                            >
                                <Eye size={14} />
                            </button>
                        </div>

                        <Image
                            width={500}
                            height={500}
                            className='max-h-[88%] max-w-[88%] w-auto h-auto object-contain mix-blend-multiply group-hover:scale-105 transition duration-300'
                            src={product.images[0]}
                            alt={product.name}
                        />
                    </div>
                </div>

                <div className='pt-3 px-0.5 flex flex-col gap-1.5'>
                    <p className='text-sm font-semibold text-zinc-800 line-clamp-1 group-hover:text-orange-600 transition-colors'>
                        {product.name}
                    </p>

                    <div className='flex items-center justify-between gap-2'>
                        <div className='flex items-center gap-1'>
                            <Rating value={rating} />
                            <span className='text-[11px] font-semibold text-zinc-700'>{exactRating}</span>
                            <span className='text-[11px] text-zinc-400'>({reviewCount})</span>
                        </div>
                        <span className={`text-[10px] font-semibold ${inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>

                    <div className='flex items-center justify-between gap-2 pt-1.5 border-t border-zinc-100 mt-0.5'>
                        <div className='flex items-baseline gap-1.5'>
                            <p className='text-base font-bold text-zinc-900'>{CURRENCY}{formatPrice(product.price)}</p>
                            {discount > 0 && (
                                <p className='text-[11px] text-zinc-400 line-through'>{CURRENCY}{formatPrice(product.mrp)}</p>
                            )}
                        </div>

                        {cartQty > 0 ? (
                            <div
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                className='inline-flex items-center gap-1.5 bg-zinc-900 text-white rounded-lg px-2 py-1 text-xs font-semibold'
                            >
                                <button type='button' onClick={handleDecrementCart} className='hover:text-orange-400 cursor-pointer' aria-label='Decrease quantity'>
                                    <Minus size={12} />
                                </button>
                                <span className='min-w-[14px] text-center'>{cartQty}</span>
                                <button type='button' onClick={handleAddToCart} className='hover:text-orange-400 cursor-pointer' aria-label='Increase quantity'>
                                    <Plus size={12} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type='button'
                                disabled={!inStock}
                                onClick={handleAddToCart}
                                className='inline-flex items-center gap-1 bg-zinc-900 hover:bg-orange-500 disabled:bg-zinc-300 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer'
                            >
                                <ShoppingCart size={12} />
                                <span>Add</span>
                            </button>
                        )}
                    </div>
                </div>
            </Link>
            {quickViewOpen && <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />}
        </>
    )
}

export default React.memo(ProductCard)
