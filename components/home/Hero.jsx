'use client'
import { assets } from '@/assets/assets'
import { CURRENCY, formatPrice } from '@/lib/utils'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'

const allCategoryCards = [
    { name: 'Smart Watches', count: '6+ Products', image: assets.product_img43, href: '/shop?category=Watch' },
    { name: 'Earbuds', count: '5+ Products', image: assets.product_img34, href: '/shop?category=Earbuds' },
    { name: 'Headphones', count: '5+ Products', image: assets.product_img37, href: '/shop?category=Headphones' },
    { name: 'Gaming', count: '6+ Products', image: assets.product_img13, href: '/shop?category=Gaming' },
    { name: 'Laptops', count: '6+ Products', image: assets.product_img17, href: '/shop?category=Laptops' },
    { name: 'Smartphones', count: '7+ Products', image: assets.product_img8, href: '/shop?category=Smartphones' },
    { name: 'Cameras', count: '6+ Products', image: assets.product_img26, href: '/shop?category=Camera' },
    { name: 'Mice & Pens', count: '6+ Products', image: assets.product_img46, href: '/shop?category=Mouse' },
]

const Hero = () => {
    const [catPage, setCatPage] = useState(0)
    const totalPages = Math.ceil(allCategoryCards.length / 4)
    const visibleCategories = allCategoryCards.slice(catPage * 4, catPage * 4 + 4)

    return (
        <div className='mx-6'>
            {/* 2-Column Promo + Flagship Hero */}
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-7xl mx-auto mt-6 mb-14'>
                {/* Left Promo Card */}
                <Link
                    href='/shop?category=Earbuds'
                    className='relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#4a0b0b] via-[#8b1e14] to-[#c93b1a] text-white p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[400px] group'
                >
                    <div className='relative z-10'>
                        <span className='inline-block text-[11px] font-medium bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full'>
                            Hot Deal
                        </span>
                        <h2 className='text-2xl sm:text-3xl font-semibold mt-4 leading-tight'>
                            Wireless Earbuds
                        </h2>
                        <p className='text-sm text-orange-200 mt-1 font-medium'>
                            Up to <span className='text-white font-bold text-lg'>40%</span> Off
                        </p>
                    </div>
                    <div className='relative z-10 flex items-center justify-center mt-4'>
                        <Image
                            src={assets.product_img9}
                            alt='Wireless Earbuds'
                            className='w-44 h-44 object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-300'
                        />
                    </div>
                </Link>

                {/* Right Main Hero Banner */}
                <div className='lg:col-span-2 relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#050816] via-[#0a1938] to-[#0e3270] text-white p-8 sm:p-12 flex flex-col justify-between min-h-[340px] lg:min-h-[400px] group'>
                    <div className='absolute right-16 top-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500/25 rounded-full blur-3xl pointer-events-none' />

                    <div className='relative z-10 max-w-md'>
                        <span className='inline-block text-[11px] font-medium bg-blue-500/25 border border-blue-400/30 text-blue-200 px-3 py-1 rounded-full'>
                            New Release
                        </span>
                        <h1 className='text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] mt-4'>
                            iPhone 18 Pro
                        </h1>
                        <p className='text-sm text-slate-300 mt-3 leading-relaxed max-w-xs'>
                            All-day battery, pro-grade triple camera system, and titanium durability — built for what&apos;s next.
                        </p>

                        <Link
                            href='/product/prod_8'
                            className='inline-flex items-center gap-3 bg-white text-zinc-900 font-semibold text-xs sm:text-sm pl-5 pr-2 py-2 rounded-full mt-7 hover:bg-zinc-100 transition'
                        >
                            <span>Shop Now</span>
                            <span className='bg-orange-500 text-white p-1.5 rounded-full'>
                                <ArrowRight size={14} />
                            </span>
                        </Link>
                    </div>

                    {/* Price Starburst Badge */}
                    <div className='hidden sm:flex absolute top-8 right-8 z-20 size-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-zinc-950 flex-col items-center justify-center shadow-lg rotate-12'>
                        <span className='text-[9px] font-bold uppercase tracking-wider'>Only</span>
                        <span className='text-sm font-extrabold leading-none'>{CURRENCY}{formatPrice(134900)}</span>
                    </div>

                    {/* Hero Product Image */}
                    <Image
                        src={assets.product_img8}
                        alt='Apple iPhone 18 Pro'
                        className='sm:absolute bottom-4 right-4 md:right-14 w-52 sm:w-64 lg:w-72 object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.6)] group-hover:scale-103 transition-transform duration-300 mt-6 sm:mt-0 mx-auto'
                    />
                </div>
            </div>

            {/* Shop by Category */}
            <div className='max-w-7xl mx-auto mb-14'>
                <div className='flex items-center justify-between mb-6'>
                    <h2 className='text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight'>Shop by Category</h2>
                    <div className='flex items-center gap-2'>
                        <button
                            type='button'
                            onClick={() => setCatPage((p) => (p - 1 + totalPages) % totalPages)}
                            aria-label='Previous categories'
                            className='p-2 rounded-full border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 transition cursor-pointer'
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            type='button'
                            onClick={() => setCatPage((p) => (p + 1) % totalPages)}
                            aria-label='Next categories'
                            className='p-2 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition cursor-pointer'
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'>
                    {visibleCategories.map((cat) => (
                        <Link
                            key={cat.name}
                            href={cat.href}
                            className='bg-white border border-zinc-200/80 hover:border-orange-300 hover:shadow-md rounded-2xl p-5 transition-all group flex flex-col justify-between'
                        >
                            <div className='flex items-start justify-between gap-2'>
                                <div>
                                    <h3 className='text-sm sm:text-base font-semibold text-zinc-900'>{cat.name}</h3>
                                    <p className='text-[11px] text-zinc-400 mt-0.5'>{cat.count}</p>
                                </div>
                                <span className='text-xs font-medium text-orange-500 flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform'>
                                    View All <ArrowRight size={12} />
                                </span>
                            </div>
                            <div className='h-36 sm:h-40 flex items-center justify-center mt-4'>
                                <Image
                                    src={cat.image}
                                    alt={cat.name}
                                    className='max-h-32 w-auto object-contain group-hover:scale-108 transition-transform duration-300'
                                />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Hero
