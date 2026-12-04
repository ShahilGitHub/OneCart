'use client'
import React, { useState } from 'react'
import ProductCard from '@/components/product/ProductCard'
import { useSelector } from 'react-redux'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { assets } from '@/assets/assets'
import brandApple from '@/assets/brands/brand_apple.png'
import brandSony from '@/assets/brands/brand_sony.png'
import brandLg from '@/assets/brands/brand_lg.webp'
import brandSamsung from '@/assets/brands/brand_samsung.png'
import brandXbox from '@/assets/brands/brand_xbox.png'
import brandDell from '@/assets/brands/brand_dell.png'
import brandAsus from '@/assets/brands/brand_asus.png'
import brandOneplus from '@/assets/brands/brand_oneplus.png'

const partners = [
    { name: 'Apple', logo: brandApple, imgClass: 'max-h-8' },
    { name: 'Sony', logo: brandSony, imgClass: 'max-h-5' },
    { name: 'LG', logo: brandLg, imgClass: 'max-h-9' },
    { name: 'Samsung', logo: brandSamsung, imgClass: 'max-h-5' },
    { name: 'Xbox', logo: brandXbox, imgClass: 'max-h-7' },
    { name: 'Dell', logo: brandDell, imgClass: 'max-h-7' },
    { name: 'Asus', logo: brandAsus, imgClass: 'max-h-6' },
    { name: 'OnePlus', logo: brandOneplus, imgClass: 'max-h-6' },
]

const BestSelling = () => {
    const products = useSelector(state => state.product.list)
    const sorted = products.slice().sort((a, b) => b.rating.length - a.rating.length)

    const [arrivalPage, setArrivalPage] = useState(0)
    const arrivalPages = Math.max(1, Math.ceil(Math.min(products.length, 9) / 3))
    const newArrivals = products.slice(arrivalPage * 3, arrivalPage * 3 + 3)
    const bestRow = sorted.slice(0, 3)

    return (
        <div className='px-6 max-w-7xl mx-auto'>
            {/* New Arrival Products */}
            <section className='my-14'>
                <div className='rounded-3xl bg-gradient-to-b from-[#4a3b32] to-[#2e241e] pt-10 pb-28 px-6 sm:px-10 text-center text-white'>
                    <h2 className='text-2xl sm:text-3xl font-semibold tracking-tight'>New Arrival Products</h2>
                    <p className='text-xs sm:text-sm text-stone-300 mt-2 max-w-md mx-auto'>
                        Freshly dropped tech &amp; accessories — designed to elevate your daily setup.
                    </p>
                </div>

                <div className='bg-white border border-zinc-200/80 rounded-3xl p-5 sm:p-8 -mt-20 mx-2 sm:mx-6 shadow-sm'>
                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
                        {newArrivals.map((product) => (
                            <ProductCard key={product.id} product={product} showWishlist />
                        ))}
                    </div>

                    <div className='flex items-center justify-between mt-6'>
                        <Link
                            href='/shop'
                            className='inline-flex items-center gap-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-medium pl-5 pr-2 py-2 rounded-full transition'
                        >
                            <span>Explore More</span>
                            <span className='bg-white text-orange-500 p-1 rounded-full'>
                                <ArrowRight size={13} />
                            </span>
                        </Link>
                        <div className='flex items-center gap-2'>
                            <button
                                type='button'
                                onClick={() => setArrivalPage((p) => (p - 1 + arrivalPages) % arrivalPages)}
                                aria-label='Previous arrivals'
                                className='p-2 rounded-full border border-zinc-200 text-zinc-500 hover:text-zinc-900 transition cursor-pointer'
                            >
                                <ChevronLeft size={15} />
                            </button>
                            <button
                                type='button'
                                onClick={() => setArrivalPage((p) => (p + 1) % arrivalPages)}
                                aria-label='Next arrivals'
                                className='p-2 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition cursor-pointer'
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Dark Tech Essentials Horizontal Banner */}
                    <Link
                        href='/shop?category=Watch'
                        className='mt-8 rounded-2xl overflow-hidden bg-gradient-to-r from-[#090d16] via-[#0f172a] to-[#1e3a8a] text-white p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 relative group'
                    >
                        <div className='max-w-md z-10'>
                            <span className='inline-block text-[10px] font-semibold uppercase tracking-wider bg-amber-400 text-zinc-950 px-2.5 py-0.5 rounded-full'>
                                Featured
                            </span>
                            <h3 className='text-2xl sm:text-3xl font-bold mt-3 leading-tight'>
                                Great deals on all your tech essentials!
                            </h3>
                            <p className='text-xs text-slate-300 mt-2'>
                                Save big on smartwatches, audio gear, and everyday electronics.
                            </p>
                        </div>
                        <div className='flex items-center gap-5 z-10'>
                            <div className='bg-gradient-to-br from-amber-400 to-orange-500 text-zinc-950 rounded-2xl px-4 py-2.5 text-center shadow-lg -rotate-6'>
                                <p className='text-[10px] font-bold uppercase'>Sale</p>
                                <p className='text-xl font-extrabold leading-none'>50% OFF</p>
                            </div>
                            <Image
                                src={assets.product_img10}
                                alt='Smart Watch'
                                className='w-32 sm:w-40 object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-300'
                            />
                        </div>
                    </Link>
                </div>
            </section>

            {/* Explore Best Selling Products */}
            <section className='my-14'>
                <div className='grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5'>
                    <Link
                        href='/shop?sort=discount'
                        className='rounded-3xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] text-white p-7 flex flex-col justify-between min-h-[190px] group overflow-hidden relative'
                    >
                        <div>
                            <span className='inline-block text-[10px] font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full'>
                                Mega Sale
                            </span>
                            <h3 className='text-2xl font-extrabold mt-2 leading-tight'>
                                UP TO <span className='text-amber-300'>70%</span> OFF
                            </h3>
                        </div>
                        <Image
                            src={assets.product_img11}
                            alt='Mega Sale'
                            className='w-28 object-contain self-end group-hover:scale-108 transition-transform duration-300'
                        />
                    </Link>

                    <div className='lg:col-span-2 rounded-3xl bg-[#F3F4F6] border border-zinc-200/80 p-7 sm:p-9 flex flex-col sm:flex-row items-center justify-between gap-6'>
                        <div className='max-w-sm'>
                            <h2 className='text-2xl sm:text-3xl font-semibold text-zinc-900 tracking-tight'>
                                Explore Best Selling Products
                            </h2>
                            <p className='text-xs sm:text-sm text-zinc-500 mt-2'>
                                Customer favorites and top-rated gadgets flying off the shelves right now.
                            </p>
                            <Link href='/shop?sort=rating' className='inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-orange-500 hover:text-orange-600 mt-4'>
                                View All <ArrowRight size={14} />
                            </Link>
                        </div>
                        <Image
                            src={assets.product_img2}
                            alt='Best Selling'
                            className='w-44 sm:w-52 object-contain'
                        />
                    </div>
                </div>

                {/* 4-Column Promo + Top 3 Best Selling */}
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'>
                    <Link
                        href='/shop?category=Earbuds'
                        className='rounded-2xl bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white p-5 flex flex-col justify-between group overflow-hidden'
                    >
                        <div>
                            <span className='inline-block text-[10px] font-semibold bg-white/20 px-2.5 py-0.5 rounded-full'>Audio</span>
                            <h3 className='text-lg sm:text-xl font-bold mt-2'>Wireless Earbuds</h3>
                            <p className='text-xs text-orange-100 mt-0.5'>UP TO 50% OFF</p>
                        </div>
                        <Image
                            src={assets.product_img9}
                            alt='Earbuds'
                            className='w-32 sm:w-36 mx-auto object-contain mt-4 group-hover:scale-105 transition-transform duration-300'
                        />
                    </Link>

                    {bestRow.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>

            {/* Trusted Partners Worldwide */}
            <section className='my-16 text-center'>
                <h2 className='text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight'>Trusted Partners Worldwide</h2>
                <p className='text-xs sm:text-sm text-zinc-500 mt-1.5 max-w-md mx-auto'>
                    Authorized retailer for leading global consumer technology brands.
                </p>
                <div className='relative mt-8 overflow-hidden py-2'>
                    <div className='pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10' />
                    <div className='pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10' />

                    <div className='flex w-max gap-4 will-change-transform animate-[marqueeScroll_28s_linear_infinite] hover:[animation-play-state:paused]'>
                        {[...partners, ...partners].map((brand, idx) => (
                            <Link
                                key={`${brand.name}-${idx}`}
                                href={`/shop?search=${encodeURIComponent(brand.name)}`}
                                aria-label={brand.name}
                                className='group shrink-0 w-40 sm:w-44 h-20 bg-white border border-zinc-200/80 rounded-2xl px-6 py-4 flex items-center justify-center shadow-2xs hover:border-orange-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300'
                            >
                                <Image
                                    src={brand.logo}
                                    alt={brand.name}
                                    className={`${brand.imgClass} w-auto max-w-[115px] object-contain opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300`}
                                />
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}

export default BestSelling
