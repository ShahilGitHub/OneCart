'use client'
import Counter from "@/components/ui/Counter";
import OrderSummary from "@/components/cart/OrderSummary";
import PageTitle from "@/components/ui/PageTitle";
import {
    deleteItemFromCart,
    moveToCart,
    removeSavedItem,
    saveForLater,
} from "@/lib/features/cart/cartSlice";
import { ArrowRight, Bookmark, ShoppingBag, Trash2Icon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { CURRENCY, formatPrice, getBrandName } from "@/lib/utils";

export default function Cart() {
    const currency = CURRENCY;
    const { cartItems, cartMeta = {}, savedForLater = [] } = useSelector(state => state.cart);
    const products = useSelector(state => state.product.list);
    const dispatch = useDispatch();

    const { cartArray, totalPrice } = useMemo(() => {
        const items = [];
        let sum = 0;
        for (const [key, value] of Object.entries(cartItems)) {
            const meta = cartMeta[key];
            const baseId = meta?.productId || String(key).split('::')[0];
            const product = products.find(p => p.id === baseId);
            if (product) {
                const effectivePrice = meta?.unitPrice ?? product.price;
                const variantLabel = meta?.variant || '';
                items.push({
                    ...product,
                    cartKey: key,
                    variant: variantLabel,
                    price: effectivePrice,
                    quantity: value,
                });
                sum += effectivePrice * value;
            }
        }
        return { cartArray: items, totalPrice: sum };
    }, [cartItems, cartMeta, products]);

    const savedProducts = useMemo(() => {
        return savedForLater
            .map(id => products.find(p => p.id === id))
            .filter(Boolean);
    }, [savedForLater, products]);

    const handleDeleteItemFromCart = (productId) => {
        dispatch(deleteItemFromCart({ productId }));
        toast.success("Removed from cart");
    };

    const handleSaveForLater = (productId) => {
        dispatch(saveForLater({ productId }));
        toast.success("Saved for later");
    };

    return (
        <div className="min-h-[75vh] bg-[#FAFAFA] py-8 px-6 text-zinc-800">
            <div className="max-w-7xl mx-auto space-y-10">
                {cartArray.length > 0 ? (
                    <>
                        <PageTitle heading="Shopping Cart" text={`${cartArray.length} item${cartArray.length > 1 ? 's' : ''} in your cart`} linkText="Continue shopping" />

                        <div className="flex items-start justify-between gap-6 max-lg:flex-col">
                            <div className="flex-1 w-full space-y-3">
                                {cartArray.map((item) => (
                                    <div
                                        key={item.cartKey || item.id}
                                        className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            <Link
                                                href={`/product/${item.id}`}
                                                className="bg-[#F7F7F8] size-20 rounded-xl flex items-center justify-center p-2.5 shrink-0"
                                            >
                                                <Image
                                                    src={item.images[0]}
                                                    className="max-h-full max-w-full object-contain mix-blend-multiply"
                                                    alt={item.name}
                                                    width={64}
                                                    height={64}
                                                />
                                            </Link>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
                                                    {getBrandName(item)} <span className="text-zinc-300">•</span> <span className="text-zinc-400">{item.category}</span>
                                                </p>
                                                <Link href={`/product/${item.id}`} className="text-sm sm:text-base font-semibold text-zinc-900 hover:text-orange-600 transition line-clamp-1">
                                                    {item.name}
                                                    {item.variant && (
                                                        <span className="ml-2 text-xs font-medium text-zinc-500">({item.variant})</span>
                                                    )}
                                                </Link>
                                                <p className="text-sm font-bold text-zinc-800 mt-0.5">
                                                    {currency}{formatPrice(item.price)}
                                                </p>
                                                <div className="flex items-center gap-4 mt-2 text-xs">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSaveForLater(item.cartKey || item.id)}
                                                        className="inline-flex items-center gap-1 text-zinc-500 hover:text-orange-600 font-medium cursor-pointer"
                                                    >
                                                        <Bookmark size={13} />
                                                        Save for later
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteItemFromCart(item.cartKey || item.id)}
                                                        className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-600 font-medium cursor-pointer"
                                                    >
                                                        <Trash2Icon size={13} />
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
                                            <Counter productId={item.cartKey || item.id} />
                                            <p className="text-base font-bold text-zinc-900">
                                                {currency}{formatPrice(item.price * item.quantity)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <OrderSummary totalPrice={totalPrice} items={cartArray} />
                        </div>
                    </>
                ) : (
                    <div className="min-h-[50vh] flex items-center justify-center">
                        <div className="max-w-md w-full bg-white border border-zinc-200/80 rounded-3xl p-10 text-center shadow-2xs">
                            <div className="mx-auto size-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4">
                                <ShoppingBag size={26} />
                            </div>
                            <h1 className="text-xl font-bold text-zinc-900">Your OneCart is empty</h1>
                            <p className="text-sm text-zinc-500 mt-2">
                                Explore smartphones, laptops, headphones, and flash deals to add items to your cart.
                            </p>
                            <Link
                                href="/shop"
                                className="inline-flex items-center gap-2 mt-6 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-7 py-3 rounded-full transition"
                            >
                                <span>Browse Store</span>
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    </div>
                )}

                {/* Saved For Later */}
                {savedProducts.length > 0 && (
                    <section className="bg-white border border-zinc-200/80 rounded-2xl p-6">
                        <h2 className="text-base font-bold text-zinc-900 mb-4">
                            Saved for Later ({savedProducts.length})
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {savedProducts.map((item) => (
                                <div key={item.id} className="border border-zinc-200/70 rounded-xl p-3.5 flex items-center gap-3.5">
                                    <div className="bg-[#F7F7F8] size-16 rounded-lg flex items-center justify-center p-2 shrink-0">
                                        <Image src={item.images[0]} alt={item.name} width={48} height={48} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-semibold text-zinc-900 truncate">{item.name}</p>
                                        <p className="text-xs font-bold text-orange-600 mt-0.5">{currency}{formatPrice(item.price)}</p>
                                        <div className="flex items-center gap-3 mt-2 text-[11px]">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    dispatch(moveToCart({ productId: item.id }));
                                                    toast.success("Moved to cart");
                                                }}
                                                className="font-semibold text-zinc-900 hover:text-orange-600 cursor-pointer"
                                            >
                                                Move to Cart
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => dispatch(removeSavedItem({ productId: item.id }))}
                                                className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}