'use client'
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import { assets } from "@/assets/assets";

const Footer = () => {
    const [email, setEmail] = useState("");

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (!email.trim()) return;
        toast.success("Subscribed to OneCart updates!");
        setEmail("");
    };

    const linkSections = [
        {
            title: "PRODUCTS",
            links: [
                { text: "Smartphones", path: "/shop?category=Smartphones" },
                { text: "Laptops", path: "/shop?category=Laptops" },
                { text: "Headphones", path: "/shop?category=Headphones" },
                { text: "Gaming", path: "/shop?category=Gaming" },
            ],
        },
        {
            title: "COMPANY",
            links: [
                { text: "Home", path: "/" },
                { text: "Shop All", path: "/shop" },
                { text: "Plus Membership", path: "/pricing" },
                { text: "Sell on OneCart", path: "/create-store" },
            ],
        },
        {
            title: "ACCOUNT",
            links: [
                { text: "Sign In", path: "/auth" },
                { text: "My Cart", path: "/cart" },
                { text: "My Orders", path: "/orders" },
                { text: "Store Dashboard", path: "/store" },
            ],
        },
        {
            title: "SUPPORT",
            links: [
                { text: "Browse Catalog", path: "/shop" },
                { text: "Track Orders", path: "/orders" },
                { text: "Saved Wishlist", path: "/shop?wishlist=true" },
                { text: "Admin Portal", path: "/admin" },
            ],
        },
    ];

    return (
        <footer className="bg-[#111113] text-zinc-400 mt-16">
            <div className="max-w-7xl mx-auto px-6 py-14">
                {/* Top Brand + Newsletter Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b border-zinc-800">
                    <div className="max-w-sm">
                        <Link href="/" className="inline-block bg-white rounded-xl px-3.5 py-2">
                            <Image src={assets.logo} alt="OneCart" className="h-5 w-auto object-contain" />
                        </Link>
                        <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                            Your destination for smartphones, gaming consoles, laptops, and smart accessories — all in one place.
                        </p>
                    </div>

                    <div className="w-full max-w-md">
                        <p className="text-sm font-semibold text-white">Join Our List!</p>
                        <p className="text-xs text-zinc-400 mt-1">Get exclusive deals, flash sales, and new arrivals delivered to your inbox.</p>
                        <form onSubmit={handleSubscribe} className="mt-3 flex items-center bg-zinc-900 border border-zinc-800 rounded-full p-1.5 focus-within:border-orange-500 transition">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address"
                                className="flex-1 bg-transparent px-4 text-sm text-white placeholder-zinc-500 outline-none"
                                required
                            />
                            <button
                                type="submit"
                                className="bg-orange-500 hover:bg-orange-600 text-white p-2.5 rounded-full transition cursor-pointer"
                                aria-label="Subscribe"
                            >
                                <ArrowRight size={16} />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Links Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-12 border-b border-zinc-800 text-sm">
                    {linkSections.map((section) => (
                        <div key={section.title}>
                            <h3 className="text-xs font-semibold tracking-wider text-white mb-4">{section.title}</h3>
                            <ul className="space-y-2.5">
                                {section.links.map((link) => (
                                    <li key={link.text}>
                                        <Link href={link.path} className="text-zinc-400 hover:text-orange-400 transition">
                                            {link.text}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
                    <p>Copyright 2025 © OneCart. All Rights Reserved.</p>
                    <div className="flex items-center gap-2">
                        {["UPI", "RuPay", "VISA", "Mastercard", "Razorpay"].map((method) => (
                            <span key={method} className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded text-[10px] font-medium">
                                {method}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
