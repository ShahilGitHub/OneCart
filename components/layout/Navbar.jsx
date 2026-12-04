'use client'
import { ChevronDown, Heart, LogOut, Search, ShoppingCart, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { assets, categories } from "@/assets/assets";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { hydrateAuth, logout } from "@/lib/features/auth/authSlice";
import { hydrateWishlist } from "@/lib/features/wishlist/wishlistSlice";
import { hydrateAddresses } from "@/lib/features/address/addressSlice";
import { hydrateCart } from "@/lib/features/cart/cartSlice";
import { hydrateRecentlyViewed } from "@/lib/features/product/productSlice";
import { CURRENCY, formatPrice, getBrandName } from "@/lib/utils";

const Navbar = () => {
    const router = useRouter();
    const dispatch = useDispatch();

    const [search, setSearch] = useState('')
    const [searchFocused, setSearchFocused] = useState(false)
    const [categoriesOpen, setCategoriesOpen] = useState(false)
    const dropdownRef = useRef(null)
    const searchRef = useRef(null)

    const cartCount = useSelector(state => state.cart.total)
    const cartHydrated = useSelector(state => state.cart.hydrated)
    const wishlistCount = useSelector(state => state.wishlist.items.length)
    const { user, isAuthenticated, hydrated } = useSelector(state => state.auth)
    const wishlistHydrated = useSelector(state => state.wishlist.hydrated)
    const addressHydrated = useSelector(state => state.address.hydrated)
    const catalogProducts = useSelector(state => state.product.list)
    const recentHydrated = useSelector(state => state.product.recentHydrated)

    useEffect(() => {
        if (!hydrated) dispatch(hydrateAuth())
        if (!wishlistHydrated) dispatch(hydrateWishlist())
        if (!addressHydrated) dispatch(hydrateAddresses())
        if (!cartHydrated) dispatch(hydrateCart())
        if (!recentHydrated) dispatch(hydrateRecentlyViewed())
    }, [dispatch, hydrated, wishlistHydrated, addressHydrated, cartHydrated, recentHydrated])

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setCategoriesOpen(false)
            }
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setSearchFocused(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const trimmedSearch = search.trim().toLowerCase()
    const searchMatches = trimmedSearch.length >= 2
        ? catalogProducts.filter((p) =>
            p.name.toLowerCase().includes(trimmedSearch) ||
            p.category.toLowerCase().includes(trimmedSearch) ||
            getBrandName(p).toLowerCase().includes(trimmedSearch)
        )
        : []
    const topSuggestions = searchMatches.slice(0, 5)

    const handleLogout = () => {
        dispatch(logout())
        toast.success('Signed out')
    }

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${encodeURIComponent(search)}`)
    }

    return (
        <nav className="bg-white border-b border-zinc-200/80 sticky top-0 z-50">
            <div className="mx-6">
                {/* Top Row */}
                <div className="flex items-center justify-between max-w-7xl mx-auto py-3.5 transition-all">
                    <div className="hidden md:flex items-center gap-7 text-base text-zinc-600 font-medium">
                        <Link href="/" className="hover:text-zinc-900 transition">Home</Link>
                        <Link href="/shop" className="hover:text-zinc-900 transition">Shop</Link>
                        <Link href="/orders" className="hover:text-zinc-900 transition">Orders</Link>
                        <Link href="/create-store" className="hover:text-zinc-900 transition">Sell</Link>
                    </div>

                    <Link href="/" className="relative flex items-center">
                        <Image src={assets.logo} alt="OneCart" className="h-5 sm:h-6 w-auto object-contain" priority />
                    </Link>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <Link href="/shop?wishlist=true" className="relative flex items-center gap-1.5 text-sm font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200/70 px-3 sm:px-3.5 py-2 rounded-full transition" title="Wishlist">
                            <Heart size={16} className={wishlistCount > 0 ? "text-red-500 fill-red-500" : ""} />
                            <span className="hidden md:inline">Saved</span>
                            {wishlistCount > 0 && (
                                <span className="text-[10px] font-semibold text-white bg-zinc-900 px-1.5 py-0.5 rounded-full leading-none">{wishlistCount}</span>
                            )}
                        </Link>

                        <Link href="/cart" className="relative flex items-center gap-2 text-sm font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200/70 px-3.5 sm:px-4 py-2 rounded-full transition">
                            <ShoppingCart size={17} />
                            <span className="hidden sm:inline">Cart</span>
                            <span className="text-[10px] font-semibold text-white bg-orange-500 px-1.5 py-0.5 rounded-full leading-none">{cartCount}</span>
                        </Link>

                        {isAuthenticated && user ? (
                            <div className="flex items-center gap-2">
                                <Link href="/profile" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200/70 px-3.5 py-2 rounded-full transition">
                                    <User size={14} className="text-orange-500" />
                                    {user.name}
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm font-medium transition text-white rounded-full cursor-pointer"
                                >
                                    <LogOut size={14} />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        ) : (
                            <Link href="/auth" className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-sm font-medium transition text-white rounded-full">
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>

                {/* Second Row: Category Dropdown + Search + Quick Links */}
                <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto pb-3.5 pt-1">
                    <div className="relative hidden sm:block shrink-0" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setCategoriesOpen((prev) => !prev)}
                            className="flex items-center gap-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200/70 px-4 py-2.5 rounded-xl transition cursor-pointer"
                        >
                            <span>All Categories</span>
                            <ChevronDown size={14} className={`transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {categoriesOpen && (
                            <div className="absolute left-0 mt-2 w-48 bg-white border border-zinc-200/90 rounded-2xl shadow-lg py-2 z-50">
                                <Link
                                    href="/shop"
                                    onClick={() => setCategoriesOpen(false)}
                                    className="block px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-orange-50 hover:text-orange-600 transition"
                                >
                                    All Products
                                </Link>
                                {categories.map((cat) => (
                                    <Link
                                        key={cat}
                                        href={`/shop?category=${encodeURIComponent(cat)}`}
                                        onClick={() => setCategoriesOpen(false)}
                                        className="block px-4 py-2 text-xs text-zinc-600 hover:bg-orange-50 hover:text-orange-600 transition"
                                    >
                                        {cat}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <div ref={searchRef} className="relative flex-1">
                        <form
                            onSubmit={(e) => {
                                setSearchFocused(false)
                                handleSearch(e)
                            }}
                            className="flex items-center text-sm gap-2.5 bg-zinc-100/90 border border-zinc-200/80 px-4 py-2 rounded-xl focus-within:border-orange-500 focus-within:bg-white transition"
                        >
                            <input
                                className="w-full bg-transparent outline-none text-zinc-800 placeholder-zinc-400 text-sm"
                                type="text"
                                placeholder="Search for products, brands and more..."
                                value={search}
                                onFocus={() => setSearchFocused(true)}
                                onChange={(e) => {
                                    setSearch(e.target.value)
                                    setSearchFocused(true)
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') setSearchFocused(false)
                                }}
                                required
                            />
                            <button type="submit" className="text-zinc-500 hover:text-orange-500 transition cursor-pointer" aria-label="Search">
                                <Search size={18} />
                            </button>
                        </form>

                        {searchFocused && trimmedSearch.length >= 2 && (
                            <div className="absolute left-0 right-0 mt-2 bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden z-50">
                                {topSuggestions.length > 0 ? (
                                    <>
                                        <div className="divide-y divide-zinc-100">
                                            {topSuggestions.map((item) => (
                                                <Link
                                                    key={item.id}
                                                    href={`/product/${item.id}`}
                                                    onClick={() => setSearchFocused(false)}
                                                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-orange-50/60 transition"
                                                >
                                                    <div className="size-10 bg-zinc-100 rounded-lg p-1.5 flex items-center justify-center shrink-0">
                                                        <Image
                                                            src={item.images[0]}
                                                            alt={item.name}
                                                            width={40}
                                                            height={40}
                                                            className="max-h-full max-w-full object-contain mix-blend-multiply"
                                                        />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-semibold text-zinc-800 truncate">{item.name}</p>
                                                        <p className="text-[11px] text-zinc-400">{getBrandName(item)} • {item.category}</p>
                                                    </div>
                                                    <span className="text-xs font-bold text-zinc-900 shrink-0">
                                                        {CURRENCY}{formatPrice(item.price)}
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                        <Link
                                            href={`/shop?search=${encodeURIComponent(search.trim())}`}
                                            onClick={() => setSearchFocused(false)}
                                            className="block text-center text-xs font-semibold text-orange-600 bg-zinc-50 hover:bg-orange-50 py-2.5 border-t border-zinc-100 transition"
                                        >
                                            View all {searchMatches.length} results for &ldquo;{search.trim()}&rdquo;
                                        </Link>
                                    </>
                                ) : (
                                    <div className="px-4 py-4 text-xs text-zinc-500 text-center">
                                        No products found for &ldquo;{search.trim()}&rdquo;.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="hidden lg:flex items-center gap-2 shrink-0">
                        <Link href="/shop?sort=discount" className="text-xs font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 rounded-xl bg-zinc-100 transition">Flash Deals</Link>
                        <Link href="/shop?sort=rating" className="text-xs font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 rounded-xl bg-zinc-100 transition">Best Sellers</Link>
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
