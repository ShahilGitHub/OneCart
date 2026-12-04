'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { toggleWishlist } from "@/lib/features/wishlist/wishlistSlice";
import {
    CheckCircle2,
    CreditCardIcon,
    Heart,
    MapPin,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Truck,
    Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Rating from "@/components/ui/Rating";
import {
    CURRENCY,
    formatPrice,
    getAverageRating,
    getBrandName,
    getDiscountPercent,
    getEstimatedDelivery,
    getExactAverageRating,
} from "@/lib/utils";
import { useDispatch, useSelector } from "react-redux";

const CATEGORY_VARIANTS = {
    Smartphones: [
        { label: '128 GB', delta: 0 },
        { label: '256 GB', delta: 10000 },
        { label: '512 GB', delta: 20000 },
    ],
    Laptops: [
        { label: '8GB / 512GB', delta: 0 },
        { label: '16GB / 512GB', delta: 15000 },
        { label: '16GB / 1TB', delta: 30000 },
    ],
    Headphones: [
        { label: 'Matte Black', delta: 0 },
        { label: 'Midnight Blue', delta: 0 },
        { label: 'Silver', delta: 500 },
    ],
    Earbuds: [
        { label: 'Standard Edition', delta: 0 },
        { label: 'ANC Pro Edition', delta: 3000 },
    ],
    Watch: [
        { label: '41mm', delta: 0 },
        { label: '45mm', delta: 3000 },
    ],
};

const ProductDetails = ({ product }) => {
    const productId = product.id;
    const currency = CURRENCY;

    const wishlistIds = useSelector(state => state.wishlist.items);
    const savedAddresses = useSelector(state => state.address.list);
    const dispatch = useDispatch();
    const router = useRouter();

    const [mainImage, setMainImage] = useState(product.images[0]);
    const [zoomStyle, setZoomStyle] = useState({ transformOrigin: 'center center', zoomed: false });
    const [qty, setQty] = useState(1);
    const variants = CATEGORY_VARIANTS[product.category] || [];
    const [selectedVariant, setSelectedVariant] = useState(variants[0] || null);
    const [pincode, setPincode] = useState(savedAddresses[0]?.zip || '560001');
    const [checkedPin, setCheckedPin] = useState(savedAddresses[0]?.zip || '560001');

    const variantDelta = selectedVariant?.delta || 0;
    const effectivePrice = (product.price || 0) + variantDelta;
    const effectiveMrp = (product.mrp || 0) + variantDelta;

    const isWishlisted = wishlistIds.includes(productId);
    const inStock = product.inStock !== false;
    const brand = getBrandName(product);
    const discount = getDiscountPercent(effectiveMrp, effectivePrice);
    const savings = Math.max(0, effectiveMrp - effectivePrice);
    const averageRating = getAverageRating(product.rating);
    const exactRating = getExactAverageRating(product.rating);
    const deliveryDate = getEstimatedDelivery(checkedPin, false);

    const handleAddToCart = () => {
        if (!inStock) return;
        dispatch(addToCart({
            productId,
            quantity: qty,
            variant: selectedVariant?.label || '',
            unitPrice: effectivePrice,
        }));
        toast.success(`${product.name}${selectedVariant ? ` (${selectedVariant.label})` : ''} added to cart`);
    };

    const handleBuyNow = () => {
        if (!inStock) return;
        dispatch(addToCart({
            productId,
            quantity: qty,
            variant: selectedVariant?.label || '',
            unitPrice: effectivePrice,
        }));
        router.push('/cart');
    };

    const handleWishlist = () => {
        dispatch(toggleWishlist(productId));
        toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    };

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setZoomStyle({ transformOrigin: `${x}% ${y}%`, zoomed: true });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white border border-zinc-200/80 rounded-2xl p-6 sm:p-8 shadow-2xs">
            {/* Gallery Column */}
            <div className="lg:col-span-5 flex max-sm:flex-col-reverse gap-3">
                <div className="flex sm:flex-col gap-2.5">
                    {product.images.map((image, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => setMainImage(image)}
                            className={`bg-[#F7F7F8] flex items-center justify-center size-20 rounded-xl border transition cursor-pointer p-2 ${
                                mainImage === image ? 'border-orange-500 ring-2 ring-orange-100' : 'border-zinc-200 hover:border-zinc-300'
                            }`}
                        >
                            <Image src={image} className="max-h-full max-w-full object-contain mix-blend-multiply" alt={`${product.name} view ${index + 1}`} width={64} height={64} />
                        </button>
                    ))}
                </div>
                <div
                    onMouseMove={handleMouseMove}
                    onMouseLeave={() => setZoomStyle({ transformOrigin: 'center center', zoomed: false })}
                    className="relative flex-1 flex justify-center items-center h-80 sm:h-[420px] bg-[#F7F7F8] rounded-2xl p-8 overflow-hidden cursor-zoom-in"
                >
                    {discount > 0 && (
                        <span className="absolute top-3.5 left-3.5 z-10 bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                            -{discount}% OFF
                        </span>
                    )}
                    <Image
                        src={mainImage}
                        alt={product.name}
                        width={480}
                        height={480}
                        style={{ transformOrigin: zoomStyle.transformOrigin }}
                        className={`max-h-[85%] max-w-[85%] w-auto h-auto object-contain mix-blend-multiply transition-transform duration-200 ${
                            zoomStyle.zoomed ? 'scale-150' : 'scale-100'
                        }`}
                    />
                </div>
            </div>

            {/* Info Column */}
            <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            <span className="text-orange-600">{brand}</span>
                            <span>•</span>
                            <span>{product.category}</span>
                        </div>
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                            inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                            <CheckCircle2 size={13} />
                            {inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 mt-2 tracking-tight">
                        {product.name}
                    </h1>

                    <div className="flex items-center gap-3 mt-2.5">
                        <div className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded">
                            <span>{exactRating}</span>
                            <span>★</span>
                        </div>
                        <Rating value={averageRating} />
                        <span className="text-xs text-zinc-500 font-medium">
                            {product.rating.length} Verified Reviews
                        </span>
                    </div>

                    {/* Price Block */}
                    <div className="mt-5 p-4 bg-[#FAFAFA] border border-zinc-200/70 rounded-xl">
                        <div className="flex items-baseline gap-3 flex-wrap">
                            <p className="text-3xl font-bold text-zinc-900">{currency}{formatPrice(effectivePrice)}</p>
                            {discount > 0 && (
                                <>
                                    <p className="text-base text-zinc-400 line-through">{currency}{formatPrice(effectiveMrp)}</p>
                                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                        Save {currency}{formatPrice(savings)} ({discount}%)
                                    </span>
                                </>
                            )}
                        </div>
                        <p className="text-[11px] text-zinc-500 mt-1">Inclusive of all taxes • EMI &amp; UPI available at checkout</p>
                    </div>

                    {/* Variants */}
                    {variants.length > 0 && (
                        <div className="mt-5">
                            <p className="text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-2">
                                Select Option: <span className="text-zinc-900">{selectedVariant?.label}</span>
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {variants.map((variant) => (
                                    <button
                                        key={variant.label}
                                        type="button"
                                        onClick={() => setSelectedVariant(variant)}
                                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                                            selectedVariant?.label === variant.label
                                                ? 'border-orange-500 bg-orange-50 text-orange-700'
                                                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                                        }`}
                                    >
                                        <span>{variant.label}</span>
                                        {variant.delta > 0 && (
                                            <span className="ml-1.5 text-[10px] text-zinc-500">
                                                (+{currency}{formatPrice(variant.delta)})
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Quantity & CTAs */}
                    <div className="flex flex-wrap items-center gap-3 mt-6">
                        <div className="inline-flex items-center border border-zinc-300 rounded-xl bg-white">
                            <button
                                type="button"
                                onClick={() => setQty(q => Math.max(1, q - 1))}
                                className="p-3 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                                aria-label="Decrease quantity"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="px-4 text-sm font-semibold text-zinc-900">{qty}</span>
                            <button
                                type="button"
                                onClick={() => setQty(q => Math.min(10, q + 1))}
                                className="p-3 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                                aria-label="Increase quantity"
                            >
                                <Plus size={14} />
                            </button>
                        </div>

                        <button
                            type="button"
                            disabled={!inStock}
                            onClick={handleAddToCart}
                            className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white px-6 py-3 text-sm font-semibold rounded-xl transition cursor-pointer"
                        >
                            <ShoppingCart size={16} />
                            <span>Add to Cart</span>
                        </button>

                        <button
                            type="button"
                            disabled={!inStock}
                            onClick={handleBuyNow}
                            className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-zinc-300 text-white px-6 py-3 text-sm font-semibold rounded-xl transition cursor-pointer"
                        >
                            <Zap size={16} />
                            <span>Buy Now</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleWishlist}
                            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                            className={`p-3 rounded-xl border transition cursor-pointer ${
                                isWishlisted
                                    ? 'border-red-200 bg-red-50 text-red-500'
                                    : 'border-zinc-200 bg-white text-zinc-500 hover:text-red-500'
                            }`}
                        >
                            <Heart size={18} className={isWishlisted ? 'fill-red-500' : ''} />
                        </button>
                    </div>

                    {/* Delivery Estimator */}
                    <div className="mt-6 p-4 border border-zinc-200/80 rounded-xl space-y-2.5">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
                                <MapPin size={14} className="text-orange-500" />
                                Check Delivery Availability
                            </span>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    if (pincode.trim().length >= 5) {
                                        setCheckedPin(pincode.trim());
                                        toast.success(`Delivery updated for PIN ${pincode.trim()}`);
                                    }
                                }}
                                className="flex items-center gap-1.5"
                            >
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={pincode}
                                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                                    placeholder="PIN code"
                                    className="w-24 px-2.5 py-1 text-xs border border-zinc-300 rounded-lg outline-none focus:border-orange-500"
                                />
                                <button type="submit" className="text-xs font-semibold text-orange-600 hover:underline px-1.5 cursor-pointer">
                                    Check
                                </button>
                            </form>
                        </div>
                        <p className="text-xs text-zinc-600 flex items-center gap-2">
                            <Truck size={15} className="text-emerald-600 shrink-0" />
                            <span>
                                Free delivery by <strong className="text-zinc-900">{deliveryDate}</strong> to <strong className="text-zinc-900">{checkedPin}</strong>
                            </span>
                        </p>
                    </div>
                </div>

                {/* Trust Row */}
                <div className="grid grid-cols-3 gap-3 pt-5 mt-5 border-t border-zinc-100 text-[11px] text-zinc-600">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-orange-500 shrink-0" />
                        <span>1 Year Brand Warranty</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CreditCardIcon size={16} className="text-orange-500 shrink-0" />
                        <span>Secure UPI &amp; Cards</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Truck size={16} className="text-orange-500 shrink-0" />
                        <span>7-Day Replacement</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;