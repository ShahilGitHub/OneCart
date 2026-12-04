'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { ArrowRight, RefreshCw, ShieldCheck, Truck, Headphones } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import { getDiscountPercent } from '@/lib/utils';

const TRUST_HIGHLIGHTS = [
    {
        icon: Truck,
        title: 'Free Pan-India Delivery',
        desc: 'Fast, insured shipping on orders above ₹999.',
    },
    {
        icon: ShieldCheck,
        title: '100% Genuine Products',
        desc: 'Authorized brand warranty & sealed retail box.',
    },
    {
        icon: RefreshCw,
        title: '7-Day Easy Replacement',
        desc: 'Hassle-free returns on eligible electronics.',
    },
    {
        icon: Headphones,
        title: 'Dedicated Customer Care',
        desc: 'Order tracking & instant issue resolution.',
    },
];

export default function RecentlyViewed() {
    const products = useSelector((state) => state.product.list);
    const recentIds = useSelector((state) => state.product.recentlyViewed);

    const recentProducts = recentIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4);

    // Recommended: top-discounted & well-rated items not in recently viewed
    const recommended = products
        .filter((p) => !recentIds.includes(p.id))
        .slice()
        .sort((a, b) => getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price))
        .slice(0, 4);

    return (
        <div className="px-6 max-w-7xl mx-auto space-y-14 my-14">
            {/* Recently Viewed (only shown once user has viewed products) */}
            {recentProducts.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">
                                Recently Viewed
                            </h2>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                Pick up right where you left off.
                            </p>
                        </div>
                        <Link href="/shop" className="text-xs sm:text-sm font-medium text-orange-500 hover:text-orange-600 flex items-center gap-1">
                            Browse All <ArrowRight size={15} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {recentProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </section>
            )}

            {/* Recommended For You */}
            <section>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">
                            Recommended For You
                        </h2>
                        <p className="text-xs text-zinc-500 mt-0.5">
                            Handpicked value deals across smartphones, audio, and laptops.
                        </p>
                    </div>
                    <Link href="/shop?sort=discount" className="text-xs sm:text-sm font-medium text-orange-500 hover:text-orange-600 flex items-center gap-1">
                        Top Deals <ArrowRight size={15} />
                    </Link>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {recommended.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>

            {/* Customer Trust & Service Highlights */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {TRUST_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                    <div
                        key={title}
                        className="bg-white border border-zinc-200/80 rounded-xl p-5 flex items-start gap-3.5"
                    >
                        <div className="size-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                            <Icon size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
                            <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{desc}</p>
                        </div>
                    </div>
                ))}
            </section>
        </div>
    );
}
