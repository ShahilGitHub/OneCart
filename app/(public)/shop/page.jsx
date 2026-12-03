'use client'
import { Suspense, useState, useMemo } from "react"
import ProductCard from "@/components/product/ProductCard"
import { MoveLeftIcon, SlidersHorizontalIcon, XIcon, ChevronDownIcon } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"

const SORT_OPTIONS = [
    { label: "Newest", value: "newest" },
    { label: "Price: Low to High", value: "price_asc" },
    { label: "Price: High to Low", value: "price_desc" },
    { label: "Top Rated", value: "rating" },
    { label: "Biggest Discount", value: "discount" },
]

const PRICE_RANGES = [
    { label: "All Prices", min: 0, max: Infinity },
    { label: "Under ₹5,000", min: 0, max: 5000 },
    { label: "₹5,000 – ₹25,000", min: 5000, max: 25000 },
    { label: "₹25,000 – ₹75,000", min: 25000, max: 75000 },
    { label: "Above ₹75,000", min: 75000, max: Infinity },
]

function ShopContent() {
    const searchParams = useSearchParams()
    const search = searchParams.get('search')
    const initialCategory = searchParams.get('category')
    const initialSort = searchParams.get('sort') || "newest"
    const wishlistOnly = searchParams.get('wishlist') === 'true'
    const router = useRouter()

    const products = useSelector(state => state.product.list)
    const wishlistIds = useSelector(state => state.wishlist.items)

    // derive unique categories from product list
    const categories = useMemo(() => {
        const cats = [...new Set(products.map(p => p.category).filter(Boolean))]
        return cats.sort()
    }, [products])

    const [selectedCategories, setSelectedCategories] = useState(
        initialCategory ? [initialCategory] : []
    )
    const [selectedPriceRange, setSelectedPriceRange] = useState(0) // index into PRICE_RANGES
    const [sortBy, setSortBy] = useState(initialSort)
    const [filtersOpen, setFiltersOpen] = useState(false)

    const toggleCategory = (cat) => {
        setSelectedCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        )
    }

    const clearFilters = () => {
        setSelectedCategories([])
        setSelectedPriceRange(0)
        setSortBy("newest")
    }

    const hasActiveFilters = selectedCategories.length > 0 || selectedPriceRange !== 0 || sortBy !== "newest"

    const filteredProducts = useMemo(() => {
        let result = search
            ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
            : [...products]

        if (wishlistOnly) {
            result = result.filter(p => wishlistIds.includes(p.id))
        }

        if (selectedCategories.length > 0) {
            result = result.filter(p => selectedCategories.includes(p.category))
        }

        const { min, max } = PRICE_RANGES[selectedPriceRange]
        if (min > 0 || max !== Infinity) {
            result = result.filter(p => p.price >= min && p.price <= max)
        }

        if (sortBy === "price_asc") result.sort((a, b) => a.price - b.price)
        else if (sortBy === "price_desc") result.sort((a, b) => b.price - a.price)
        else if (sortBy === "discount") {
            result.sort((a, b) => ((b.mrp - b.price) / (b.mrp || 1)) - ((a.mrp - a.price) / (a.mrp || 1)))
        }
        else if (sortBy === "rating") {
            result.sort((a, b) => {
                const avgA = a.rating.reduce((s, r) => s + r.rating, 0) / a.rating.length
                const avgB = b.rating.reduce((s, r) => s + r.rating, 0) / b.rating.length
                return avgB - avgA
            })
        }
        // "newest" keeps original order

        return result
    }, [products, search, wishlistOnly, wishlistIds, selectedCategories, selectedPriceRange, sortBy])

    return (
        <div className="min-h-[70vh] mx-6">
            <div className="max-w-7xl mx-auto">

                {/* Header row */}
                <div className="flex items-center justify-between my-6 flex-wrap gap-3">
                    <h1
                        onClick={() => { router.push('/shop'); clearFilters() }}
                        className="text-2xl text-slate-500 flex items-center gap-2 cursor-pointer"
                    >
                        {search && <MoveLeftIcon size={20} />}
                        All <span className="text-slate-700 font-medium">Products</span>
                        <span className="text-base text-slate-400 font-normal">({filteredProducts.length})</span>
                    </h1>

                    <div className="flex items-center gap-3">
                        {/* Sort dropdown */}
                        <div className="relative">
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                className="appearance-none pl-3 pr-8 py-2 text-sm border border-zinc-200 rounded-xl bg-white text-zinc-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-400"
                            >
                                {SORT_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <ChevronDownIcon size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>

                        {/* Mobile filter toggle */}
                        <button
                            onClick={() => setFiltersOpen(o => !o)}
                            className="sm:hidden flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
                        >
                            <SlidersHorizontalIcon size={14} />
                            Filters
                            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-green-500 ml-0.5" />}
                        </button>
                    </div>
                </div>

                <div className="flex gap-8 mb-32">

                    {/* Sidebar filters — desktop always visible, mobile drawer */}
                    <aside className={`
                        shrink-0 w-52
                        sm:block
                        ${filtersOpen ? 'block' : 'hidden'}
                        sm:static fixed inset-y-0 left-0 z-40 bg-white sm:bg-transparent
                        sm:shadow-none shadow-xl sm:p-0 p-6 overflow-y-auto
                        transition-all
                    `}>
                        {/* Mobile close button */}
                        <div className="flex items-center justify-between mb-4 sm:hidden">
                            <span className="font-semibold text-slate-700">Filters</span>
                            <button onClick={() => setFiltersOpen(false)}>
                                <XIcon size={18} className="text-slate-500" />
                            </button>
                        </div>

                        {/* Clear filters */}
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="text-xs text-orange-600 font-medium hover:underline mb-4 block cursor-pointer"
                            >
                                Clear all filters
                            </button>
                        )}

                        {/* Categories */}
                        <div className="mb-6">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Category</p>
                            <div className="flex flex-col gap-2">
                                {categories.map(cat => (
                                    <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(cat)}
                                            onChange={() => toggleCategory(cat)}
                                            className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                                            {cat}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Price range */}
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Price</p>
                            <div className="flex flex-col gap-2">
                                {PRICE_RANGES.map((range, idx) => (
                                    <label key={range.label} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="price"
                                            checked={selectedPriceRange === idx}
                                            onChange={() => setSelectedPriceRange(idx)}
                                            className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                                            {range.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Mobile overlay backdrop */}
                    {filtersOpen && (
                        <div
                            className="sm:hidden fixed inset-0 z-30 bg-black/30"
                            onClick={() => setFiltersOpen(false)}
                        />
                    )}

                    {/* Product grid */}
                    <div className="flex-1">
                        {filteredProducts.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                                {filteredProducts.map(product => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
                                <SlidersHorizontalIcon size={36} className="mb-3 opacity-40" />
                                <p className="text-lg font-medium">No products match your filters</p>
                                <button onClick={clearFilters} className="mt-3 text-sm text-orange-600 hover:underline cursor-pointer">
                                    Clear filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function Shop() {
    return (
        <Suspense fallback={<div>Loading shop...</div>}>
            <ShopContent />
        </Suspense>
    )
}