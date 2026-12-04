'use client'
import { Suspense, useState, useMemo, useEffect } from "react"
import ProductCard from "@/components/product/ProductCard"
import {
    MoveLeftIcon,
    SlidersHorizontalIcon,
    XIcon,
    ChevronDownIcon,
    LayoutGrid,
    List,
    Star,
    ChevronLeft,
    ChevronRight,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"
import { getBrandName } from "@/lib/utils"

const SORT_OPTIONS = [
    { label: "Newest Arrivals", value: "newest" },
    { label: "Popularity", value: "popularity" },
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

const RATING_OPTIONS = [
    { label: "All Ratings", value: 0 },
    { label: "4.5★ & above", value: 4.5 },
    { label: "4.0★ & above", value: 4.0 },
]

const PAGE_SIZE = 12

function ShopContent() {
    const searchParams = useSearchParams()
    const search = searchParams.get('search')
    const initialCategory = searchParams.get('category')
    const initialSort = searchParams.get('sort') || "newest"
    const wishlistOnly = searchParams.get('wishlist') === 'true'
    const router = useRouter()

    const products = useSelector(state => state.product.list)
    const wishlistIds = useSelector(state => state.wishlist.items)

    const categories = useMemo(() => {
        return [...new Set(products.map(p => p.category).filter(Boolean))].sort()
    }, [products])

    const brands = useMemo(() => {
        return [...new Set(products.map(p => getBrandName(p)).filter(Boolean))].sort()
    }, [products])

    const [selectedCategories, setSelectedCategories] = useState(
        initialCategory ? [initialCategory] : []
    )
    const [selectedBrands, setSelectedBrands] = useState([])
    const [selectedPriceRange, setSelectedPriceRange] = useState(0)
    const [minRating, setMinRating] = useState(0)
    const [inStockOnly, setInStockOnly] = useState(false)
    const [sortBy, setSortBy] = useState(initialSort)
    const [viewMode, setViewMode] = useState('grid')
    const [currentPage, setCurrentPage] = useState(1)
    const [filtersOpen, setFiltersOpen] = useState(false)
    const [showAllBrands, setShowAllBrands] = useState(false)

    useEffect(() => {
        setSelectedCategories(initialCategory ? [initialCategory] : [])
        setCurrentPage(1)
    }, [initialCategory])

    useEffect(() => {
        setSortBy(initialSort)
        setCurrentPage(1)
    }, [initialSort])

    useEffect(() => {
        setCurrentPage(1)
    }, [search, wishlistOnly, selectedBrands, selectedPriceRange, minRating, inStockOnly])

    const toggleCategory = (cat) => {
        setSelectedCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        )
        setCurrentPage(1)
    }

    const toggleBrand = (brand) => {
        setSelectedBrands(prev =>
            prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
        )
        setCurrentPage(1)
    }

    const clearFilters = () => {
        setSelectedCategories([])
        setSelectedBrands([])
        setSelectedPriceRange(0)
        setMinRating(0)
        setInStockOnly(false)
        setSortBy("newest")
        setCurrentPage(1)
    }

    const hasActiveFilters =
        selectedCategories.length > 0 ||
        selectedBrands.length > 0 ||
        selectedPriceRange !== 0 ||
        minRating > 0 ||
        inStockOnly ||
        sortBy !== "newest"

    const filteredProducts = useMemo(() => {
        const q = search?.trim().toLowerCase() || ''
        let result = q
            ? products.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                getBrandName(p).toLowerCase().includes(q)
            )
            : [...products]

        if (wishlistOnly) {
            result = result.filter(p => wishlistIds.includes(p.id))
        }

        if (selectedCategories.length > 0) {
            result = result.filter(p => selectedCategories.includes(p.category))
        }

        if (selectedBrands.length > 0) {
            result = result.filter(p => selectedBrands.includes(getBrandName(p)))
        }

        const { min, max } = PRICE_RANGES[selectedPriceRange]
        if (min > 0 || max !== Infinity) {
            result = result.filter(p => p.price >= min && p.price <= max)
        }

        if (minRating > 0) {
            result = result.filter(p => {
                if (!p.rating?.length) return false
                const avg = p.rating.reduce((s, r) => s + r.rating, 0) / p.rating.length
                return avg >= minRating
            })
        }

        if (inStockOnly) {
            result = result.filter(p => p.inStock !== false)
        }

        if (sortBy === "price_asc") result.sort((a, b) => a.price - b.price)
        else if (sortBy === "price_desc") result.sort((a, b) => b.price - a.price)
        else if (sortBy === "popularity") result.sort((a, b) => (b.rating?.length || 0) - (a.rating?.length || 0))
        else if (sortBy === "discount") {
            result.sort((a, b) => ((b.mrp - b.price) / (b.mrp || 1)) - ((a.mrp - a.price) / (a.mrp || 1)))
        }
        else if (sortBy === "rating") {
            result.sort((a, b) => {
                const avgA = a.rating?.length ? a.rating.reduce((s, r) => s + r.rating, 0) / a.rating.length : 0
                const avgB = b.rating?.length ? b.rating.reduce((s, r) => s + r.rating, 0) / b.rating.length : 0
                return avgB - avgA
            })
        }

        return result
    }, [products, search, wishlistOnly, wishlistIds, selectedCategories, selectedBrands, selectedPriceRange, minRating, inStockOnly, sortBy])

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
    const safePage = Math.min(currentPage, totalPages)
    const paginatedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

    return (
        <div className="min-h-[70vh] bg-[#FAFAFA] py-6 px-6">
            <div className="max-w-7xl mx-auto">

                {/* Header row */}
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                    <div>
                        <h1
                            onClick={() => { router.push('/shop'); clearFilters() }}
                            className="text-2xl text-zinc-900 font-semibold flex items-center gap-2 cursor-pointer"
                        >
                            {search && <MoveLeftIcon size={20} />}
                            {wishlistOnly ? 'My Wishlist' : search ? `Results for "${search}"` : 'All Products'}
                        </h1>
                        <p className="text-xs text-zinc-500 mt-1">
                            {filteredProducts.length > 0
                                ? `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filteredProducts.length)} of ${filteredProducts.length} products`
                                : '0 products found'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {/* Grid/List Toggle */}
                        <div className="hidden sm:flex items-center bg-white border border-zinc-200 rounded-xl p-1">
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                aria-label="Grid view"
                                className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'grid' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}
                            >
                                <LayoutGrid size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('list')}
                                aria-label="List view"
                                className={`p-1.5 rounded-lg transition cursor-pointer ${viewMode === 'list' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}
                            >
                                <List size={15} />
                            </button>
                        </div>

                        {/* Sort dropdown */}
                        <div className="relative">
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                className="appearance-none pl-3.5 pr-8 py-2 text-xs sm:text-sm border border-zinc-200 rounded-xl bg-white text-zinc-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-400"
                            >
                                {SORT_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <ChevronDownIcon size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                        </div>

                        {/* Mobile filter toggle */}
                        <button
                            type="button"
                            onClick={() => setFiltersOpen(o => !o)}
                            className="sm:hidden flex items-center gap-1.5 px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white text-zinc-700"
                        >
                            <SlidersHorizontalIcon size={14} />
                            Filters
                            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-orange-500 ml-0.5" />}
                        </button>
                    </div>
                </div>

                <div className="flex gap-6 mb-20 items-start">

                    {/* Sidebar filters */}
                    <aside className={`
                        shrink-0 w-52
                        sm:block
                        ${filtersOpen ? 'block' : 'hidden'}
                        sm:static fixed inset-y-0 left-0 z-40 sm:z-auto bg-white sm:bg-white sm:border sm:border-zinc-200/80 sm:rounded-2xl sm:p-4 lg:p-5 sm:h-fit
                        sm:shadow-none shadow-xl p-6 overflow-y-auto
                        transition-all
                    `}>
                        <div className="flex items-center justify-between mb-4 sm:hidden">
                            <span className="font-semibold text-zinc-800">Filters</span>
                            <button type="button" onClick={() => setFiltersOpen(false)}>
                                <XIcon size={18} className="text-zinc-500" />
                            </button>
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="text-xs text-orange-600 font-semibold hover:underline mb-4 block cursor-pointer"
                            >
                                Clear all filters
                            </button>
                        )}

                        {/* Availability */}
                        <div className="mb-5 pb-5 border-b border-zinc-100">
                            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">Availability</p>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={inStockOnly}
                                    onChange={(e) => setInStockOnly(e.target.checked)}
                                    className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
                                />
                                <span className="text-xs text-zinc-700 font-medium">In Stock Only</span>
                            </label>
                        </div>

                        {/* Categories */}
                        <div className="mb-5 pb-5 border-b border-zinc-100">
                            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">Category</p>
                            <div className="flex flex-col gap-2">
                                {categories.map(cat => (
                                    <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(cat)}
                                            onChange={() => toggleCategory(cat)}
                                            className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span className="text-xs text-zinc-600 group-hover:text-zinc-900 transition-colors">
                                            {cat}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Brands */}
                        <div className="mb-5 pb-5 border-b border-zinc-100">
                            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">Brand</p>
                            <div className="flex flex-col gap-2">
                                {(showAllBrands ? brands : brands.slice(0, 8)).map(brand => (
                                    <label key={brand} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={selectedBrands.includes(brand)}
                                            onChange={() => toggleBrand(brand)}
                                            className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span className="text-xs text-zinc-600 group-hover:text-zinc-900 transition-colors">
                                            {brand}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {brands.length > 8 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAllBrands(prev => !prev)}
                                    className="mt-2.5 text-[11px] font-semibold text-orange-600 hover:underline cursor-pointer"
                                >
                                    {showAllBrands ? 'Show less' : `+ Show all (${brands.length})`}
                                </button>
                            )}
                        </div>

                        {/* Price range */}
                        <div className="mb-5 pb-5 border-b border-zinc-100">
                            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">Price</p>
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
                                        <span className="text-xs text-zinc-600 group-hover:text-zinc-900 transition-colors">
                                            {range.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Customer Rating */}
                        <div>
                            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">Customer Rating</p>
                            <div className="flex flex-col gap-2">
                                {RATING_OPTIONS.map((opt) => (
                                    <label key={opt.label} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="rating"
                                            checked={minRating === opt.value}
                                            onChange={() => setMinRating(opt.value)}
                                            className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span className="text-xs text-zinc-600 group-hover:text-zinc-900 flex items-center gap-1">
                                            {opt.value > 0 && <Star size={11} className="fill-amber-400 text-amber-400" />}
                                            {opt.label}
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

                    {/* Product catalog + pagination */}
                    <div className="flex-1 min-w-0">
                        {paginatedProducts.length > 0 ? (
                            <>
                                <div className={
                                    viewMode === 'list'
                                        ? 'flex flex-col gap-4'
                                        : 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4'
                                }>
                                    {paginatedProducts.map(product => (
                                        <ProductCard key={product.id} product={product} viewMode={viewMode} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-center gap-2 mt-10">
                                        <button
                                            type="button"
                                            disabled={safePage <= 1}
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            className="p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:border-orange-400 disabled:opacity-40 cursor-pointer"
                                            aria-label="Previous page"
                                        >
                                            <ChevronLeft size={16} />
                                        </button>
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                            <button
                                                key={page}
                                                type="button"
                                                onClick={() => setCurrentPage(page)}
                                                className={`min-w-[34px] h-[34px] rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                                    safePage === page
                                                        ? 'bg-zinc-900 text-white border-zinc-900'
                                                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-orange-400'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        ))}
                                        <button
                                            type="button"
                                            disabled={safePage >= totalPages}
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            className="p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:border-orange-400 disabled:opacity-40 cursor-pointer"
                                            aria-label="Next page"
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="bg-white border border-zinc-200/80 rounded-2xl flex flex-col items-center justify-center py-20 px-6 text-center">
                                <SlidersHorizontalIcon size={36} className="mb-3 text-zinc-300" />
                                <p className="text-lg font-semibold text-zinc-800">No products match your filters</p>
                                <p className="text-xs text-zinc-500 mt-1">Try adjusting or clearing your active filters.</p>
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="mt-4 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-5 py-2.5 rounded-full transition cursor-pointer"
                                >
                                    Clear All Filters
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
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-zinc-500">Loading catalog...</div>}>
            <ShopContent />
        </Suspense>
    )
}