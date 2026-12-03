'use client'
import React, { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { assets } from '@/assets/assets'

const leftMosaic = [assets.product_img1, assets.product_img2, assets.product_img3, assets.product_img4]
const rightMosaic = [assets.product_img5, assets.product_img6, assets.product_img8, assets.product_img9]

const Newsletter = () => {
    const router = useRouter()
    const [query, setQuery] = useState('')

    const handleSearch = (e) => {
        e.preventDefault()
        if (query.trim()) {
            router.push(`/shop?search=${encodeURIComponent(query.trim())}`)
        } else {
            router.push('/shop')
        }
    }

    return (
        <div className='mx-6 my-16 max-w-7xl xl:mx-auto relative overflow-hidden rounded-3xl bg-white border border-zinc-200/80 py-14 sm:py-20 px-6'>
            {/* Left Product Mosaic (Desktop) */}
            <div className='hidden lg:grid grid-cols-2 gap-3 absolute left-6 top-1/2 -translate-y-1/2 w-52 opacity-80 pointer-events-none'>
                {leftMosaic.map((img, i) => (
                    <div key={i} className='bg-[#F7F7F8] rounded-2xl p-3 h-24 flex items-center justify-center border border-zinc-100'>
                        <Image src={img} alt='' className='max-h-16 w-auto object-contain' />
                    </div>
                ))}
                <div className='absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-white' />
            </div>

            {/* Right Product Mosaic (Desktop) */}
            <div className='hidden lg:grid grid-cols-2 gap-3 absolute right-6 top-1/2 -translate-y-1/2 w-52 opacity-80 pointer-events-none'>
                {rightMosaic.map((img, i) => (
                    <div key={i} className='bg-[#F7F7F8] rounded-2xl p-3 h-24 flex items-center justify-center border border-zinc-100'>
                        <Image src={img} alt='' className='max-h-16 w-auto object-contain' />
                    </div>
                ))}
                <div className='absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-white' />
            </div>

            {/* Center Copy + Search */}
            <div className='relative z-10 max-w-xl mx-auto text-center'>
                <h2 className='text-2xl sm:text-4xl font-semibold text-zinc-900 tracking-tight leading-snug'>
                    Discover Cool<br />Innovations with <span className='text-orange-500'>OneCart!</span>
                </h2>
                <p className='text-xs sm:text-sm text-zinc-500 mt-3 max-w-md mx-auto'>
                    Explore the latest smart gadgets, consoles, laptops, and everyday tech essentials curated for you.
                </p>

                <form onSubmit={handleSearch} className='mt-7 flex items-center bg-[#F7F7F8] border border-zinc-200 rounded-xl p-1.5 max-w-md mx-auto focus-within:border-orange-500 focus-within:bg-white transition'>
                    <input
                        type='text'
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder='Search for products, brands...'
                        className='flex-1 bg-transparent px-3.5 py-2 text-sm text-zinc-800 placeholder-zinc-400 outline-none'
                    />
                    <button
                        type='submit'
                        className='bg-orange-500 hover:bg-orange-600 text-white p-2.5 rounded-lg transition cursor-pointer'
                        aria-label='Search'
                    >
                        <Search size={17} />
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Newsletter
