'use client'
import React from 'react'
import ProductCard from '@/components/product/ProductCard'
import CountdownTimer from '@/components/ui/CountdownTimer'
import { useSelector } from 'react-redux'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { assets } from '@/assets/assets'

const LatestProducts = () => {
    const products = useSelector(state => state.product.list)
    const sorted = products.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    const firstRow = sorted.slice(0, 4)
    const secondRow = sorted.slice(4, 8)

    return (
        <div className='px-6 my-14 max-w-7xl mx-auto'>
            {/* Section Header */}
            <div className='flex items-center justify-between mb-6'>
                <h2 className='text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight'>
                    Check Out Today&apos;s Great Deal
                </h2>
                <Link href='/shop' className='text-xs sm:text-sm font-medium text-orange-500 hover:text-orange-600 flex items-center gap-1'>
                    View All <ArrowRight size={15} />
                </Link>
            </div>

            {/* First Row of 4 Deals */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'>
                {firstRow.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>

            {/* Mid-Section Smart Device Collection Promo Banner */}
            <div className='relative my-10 rounded-3xl overflow-hidden bg-gradient-to-r from-[#0e0b2b] via-[#1b1654] to-[#1d4ed8] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8'>
                <div className='absolute right-10 top-1/2 -translate-y-1/2 w-72 h-72 bg-purple-500/25 rounded-full blur-3xl pointer-events-none' />

                <div className='relative z-10 max-w-lg'>
                    <h3 className='text-2xl sm:text-4xl font-bold leading-tight'>
                        Grab <span className='bg-orange-500 px-2.5 py-0.5 rounded-lg inline-block'>50%</span> Off<br />
                        Smart Device Collection
                    </h3>
                    <p className='text-xs sm:text-sm text-indigo-200 mt-3 max-w-md'>
                        Upgrade your everyday setup with top-rated headphones, smartwatches, and accessories at limited-time prices.
                    </p>

                    <Link
                        href='/shop'
                        className='inline-flex items-center gap-3 bg-white text-zinc-900 font-semibold text-xs sm:text-sm pl-5 pr-2 py-2 rounded-full mt-6 hover:bg-zinc-100 transition'
                    >
                        <span>Explore Now</span>
                        <span className='bg-orange-500 text-white p-1.5 rounded-full'>
                            <ArrowRight size={14} />
                        </span>
                    </Link>

                    <div className='mt-7'>
                        <p className='text-[10px] uppercase tracking-widest text-indigo-300 font-medium mb-2'>Limited Time Offer</p>
                        <CountdownTimer />
                    </div>
                </div>

                <div className='relative z-10 flex items-center justify-center'>
                    <Image
                        src={assets.product_img4}
                        alt='Smart Device Collection'
                        className='w-56 sm:w-72 object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)]'
                    />
                </div>
            </div>

            {/* Second Row of 4 Deals */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'>
                {secondRow.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    )
}

export default LatestProducts
