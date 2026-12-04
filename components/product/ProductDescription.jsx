'use client'
import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import Rating from "@/components/ui/Rating"
import { getBrandName } from "@/lib/utils"

const ProductDescription = ({ product }) => {

    const [selectedTab, setSelectedTab] = useState('Description')
    const brand = getBrandName(product)

    return (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 sm:p-8 text-sm text-zinc-600">

            {/* Tabs */}
            <div className="flex border-b border-zinc-200 mb-6 max-w-2xl">
                {['Description', 'Specifications', 'Reviews'].map((tab, index) => (
                    <button
                        className={`${tab === selectedTab ? 'border-b-2 border-orange-500 text-zinc-900 font-semibold' : 'text-zinc-400 hover:text-zinc-700'} px-4 py-2.5 font-medium transition cursor-pointer`}
                        key={index}
                        onClick={() => setSelectedTab(tab)}
                    >
                        {tab === 'Reviews' ? `Reviews (${product.rating?.length || 0})` : tab}
                    </button>
                ))}
            </div>

            {/* Description */}
            {selectedTab === "Description" && (
                <p className="max-w-2xl leading-relaxed text-zinc-600">{product.description}</p>
            )}

            {/* Specifications */}
            {selectedTab === "Specifications" && (
                <div className="max-w-xl border border-zinc-200 rounded-xl overflow-hidden">
                    <table className="w-full text-xs sm:text-sm">
                        <tbody className="divide-y divide-zinc-100">
                            <tr>
                                <td className="bg-zinc-50 px-4 py-3 font-medium text-zinc-500 w-40">Brand</td>
                                <td className="px-4 py-3 text-zinc-900 font-medium">{brand}</td>
                            </tr>
                            <tr>
                                <td className="bg-zinc-50 px-4 py-3 font-medium text-zinc-500">Category</td>
                                <td className="px-4 py-3 text-zinc-900">{product.category}</td>
                            </tr>
                            <tr>
                                <td className="bg-zinc-50 px-4 py-3 font-medium text-zinc-500">Model SKU</td>
                                <td className="px-4 py-3 text-zinc-900 uppercase">{product.id}</td>
                            </tr>
                            <tr>
                                <td className="bg-zinc-50 px-4 py-3 font-medium text-zinc-500">Availability</td>
                                <td className="px-4 py-3 text-emerald-700 font-medium">{product.inStock !== false ? 'In Stock' : 'Out of Stock'}</td>
                            </tr>
                            <tr>
                                <td className="bg-zinc-50 px-4 py-3 font-medium text-zinc-500">Warranty</td>
                                <td className="px-4 py-3 text-zinc-900">1 Year Official Manufacturer Warranty</td>
                            </tr>
                            <tr>
                                <td className="bg-zinc-50 px-4 py-3 font-medium text-zinc-500">In the Box</td>
                                <td className="px-4 py-3 text-zinc-900">Main Unit, Documentation, Warranty Card</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}

            {/* Reviews */}
            {selectedTab === "Reviews" && (
                <div className="flex flex-col gap-6 mt-8 max-w-2xl">
                    {product.rating.map((item, index) => (
                        <div key={index} className="flex gap-4 pb-6 border-b border-zinc-100 last:border-0">
                            <Image src={item.user.image} alt={item.user.name} className="size-10 rounded-full object-cover shrink-0" width={100} height={100} />
                            <div>
                                <div className="flex items-center gap-2">
                                    <Rating value={Math.round(item.rating)} sizeClass="size-4" />
                                    <span className="text-xs font-semibold text-zinc-700">{item.rating.toFixed(1)}</span>
                                </div>
                                <p className="text-sm text-zinc-700 max-w-lg my-2.5 leading-relaxed">{item.review}</p>
                                <div className="flex items-center gap-2 text-xs text-zinc-400">
                                    <span className="font-medium text-zinc-800">{item.user.name}</span>
                                    <span>•</span>
                                    <span>Verified Purchase</span>
                                    <span>•</span>
                                    <span>{new Date(item.createdAt).toDateString()}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Store Page */}
            <div className="flex items-center gap-3 mt-14">
                <Image src={product.store.logo} alt={product.store.name} className="size-11 rounded-full ring ring-zinc-200 object-cover" width={100} height={100} />
                <div>
                    <p className="font-medium text-zinc-700">Sold by {product.store.name}</p>
                    <Link href={`/shop/${product.store.username}`} className="flex items-center gap-1.5 text-orange-500 hover:text-orange-600 font-medium text-xs mt-0.5">
                        Visit Store <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default ProductDescription