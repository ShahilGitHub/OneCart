'use client'
import React from 'react'
import toast from 'react-hot-toast';

export default function Banner() {

    const [isOpen, setIsOpen] = React.useState(true);

    const handleClaim = () => {
        setIsOpen(false);
        toast.success('Coupon copied to clipboard!');
        navigator.clipboard.writeText('NEW20');
    };

    return isOpen && (
        <div className="w-full px-6 py-2 font-medium text-xs sm:text-sm text-white bg-zinc-950 border-b border-zinc-800">
            <div className='flex items-center justify-between max-w-7xl mx-auto'>
                <p className='flex items-center gap-2'>
                    <span className='bg-orange-500 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full'>Deal</span>
                    <span>Get 20% OFF on Your First Order — Use code <strong className='text-orange-400'>NEW20</strong></span>
                </p>
                <div className="flex items-center space-x-4">
                    <button onClick={handleClaim} type="button" className="font-medium text-xs text-zinc-950 bg-white hover:bg-orange-500 hover:text-white transition px-4 py-1 rounded-full max-sm:hidden cursor-pointer">Claim Offer</button>
                    <button onClick={() => setIsOpen(false)} type="button" className="text-zinc-400 hover:text-white p-1 rounded-full cursor-pointer">
                        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect y="12.532" width="17.498" height="2.1" rx="1.05" transform="rotate(-45.74 0 12.532)" fill="currentColor" />
                            <rect x="12.533" y="13.915" width="17.498" height="2.1" rx="1.05" transform="rotate(-135.74 12.533 13.915)" fill="currentColor" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};