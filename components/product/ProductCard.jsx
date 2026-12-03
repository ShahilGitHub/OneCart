'use client'
import { Heart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import Rating from '@/components/ui/Rating'
import { CURRENCY, formatPrice, getAverageRating, getDiscountPercent } from '@/lib/utils'
import { toggleWishlist } from '@/lib/features/wishlist/wishlistSlice'

const ProductCard = ({ product, showWishlist = false }) => {
    const dispatch = useDispatch()
    const wishlistIds = useSelector((state) => state.wishlist.items)
    const isWishlisted = wishlistIds.includes(product.id)

    const rating = getAverageRating(product.rating)
    const discount = getDiscountPercent(product.mrp, product.price)

    const handleWishlist = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(toggleWishlist(product.id))
        toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    }

    return (
        <Link
            href={`/product/${product.id}`}
            className='group bg-white border border-zinc-200/80 hover:border-orange-300 hover:shadow-md rounded-2xl p-3.5 transition-all duration-300 flex flex-col justify-between'
        >
            <div>
                <div className='flex items-center justify-between text-[11px] text-zinc-400 mb-2 px-1'>
                    <span className='font-medium uppercase tracking-wider'>{product.category}</span>
                    {discount > 0 && (
                        <span className='bg-orange-50 text-orange-600 font-semibold px-2 py-0.5 rounded-full'>
                            -{discount}%
                        </span>
                    )}
                </div>
                <div className='relative bg-[#F7F7F8] h-48 sm:h-56 rounded-xl flex items-center justify-center overflow-hidden p-5'>
                    <button
                        type='button'
                        onClick={handleWishlist}
                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                        className={`absolute top-3 right-3 bg-white p-1.5 rounded-full shadow-2xs transition z-10 cursor-pointer ${
                            isWishlisted
                                ? 'text-red-500 opacity-100'
                                : showWishlist
                                    ? 'text-zinc-400 hover:text-red-500 opacity-100'
                                    : 'text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
                        }`}
                    >
                        <Heart size={14} className={isWishlisted ? 'fill-red-500' : ''} />
                    </button>
                    <Image
                        width={500}
                        height={500}
                        className='max-h-[88%] max-w-[88%] w-auto h-auto object-contain mix-blend-multiply group-hover:scale-108 transition duration-300'
                        src={product.images[0]}
                        alt={product.name}
                    />
                </div>
            </div>
            <div className='pt-3 px-1'>
                <div className='flex items-baseline gap-2'>
                    <p className='text-base font-bold text-orange-500'>{CURRENCY}{formatPrice(product.price)}</p>
                    {discount > 0 && (
                        <p className='text-xs text-zinc-400 line-through'>{CURRENCY}{formatPrice(product.mrp)}</p>
                    )}
                </div>
                <p className='text-sm font-medium text-zinc-800 truncate mt-0.5 group-hover:text-orange-600 transition-colors'>
                    {product.name}
                </p>
                <div className='flex items-center gap-1 mt-1.5'>
                    <Rating value={rating} />
                    <span className='text-[11px] text-zinc-400 ml-1'>({product.rating?.length || 0})</span>
                </div>
            </div>
        </Link>
    )
}

export default ProductCard
