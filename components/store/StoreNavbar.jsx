'use client'
import Image from "next/image"
import Link from "next/link"
import { assets } from "@/assets/assets"

const StoreNavbar = () => {


    return (
        <div className="flex items-center justify-between px-12 py-3 border-b border-slate-200 transition-all">
            <Link href="/" className="relative flex items-center">
                <Image src={assets.logo} alt="OneCart" className="h-5 w-auto object-contain" />
                <p className="absolute text-xs font-semibold -top-1 -right-12 px-3 p-0.5 rounded-full flex items-center gap-2 text-white bg-orange-500">
                    Store
                </p>
            </Link>
            <div className="flex items-center gap-3">
                <p>Hi, Seller</p>
            </div>
        </div>
    )
}

export default StoreNavbar