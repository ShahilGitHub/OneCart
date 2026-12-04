'use client'
import PageTitle from "@/components/ui/PageTitle"
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";
import { ArrowRight, Package, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import OrderItem from "@/components/orders/OrderItem";
import { apiRequest } from "@/lib/api";

export default function Orders() {

    const [orders, setOrders] = useState([]);
    const { isAuthenticated, hydrated } = useSelector(state => state.auth);

    useEffect(() => {
        if (!isAuthenticated) {
            setOrders([]);
            return;
        }
        apiRequest('/orders')
            .then((res) => setOrders(res.orders || []))
            .catch(() => setOrders([]));
    }, [isAuthenticated]);

    if (hydrated && !isAuthenticated) {
        return (
            <div className="min-h-[75vh] bg-[#FAFAFA] py-12 px-6">
                <div className="max-w-4xl mx-auto">
                    <p className="text-xs text-zinc-400 mb-4">
                        <Link href="/" className="hover:text-zinc-700">Home</Link>
                        <span className="mx-2">/</span>
                        <span className="text-zinc-700 font-medium">Your Orders</span>
                    </p>

                    <div className="bg-white border border-zinc-200/80 rounded-3xl p-8 sm:p-12 shadow-2xs grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
                        <div className="md:col-span-3 space-y-4">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                                <Package size={13} /> OneCart Orders
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                                Track, return, or buy things again
                            </h1>
                            <p className="text-sm text-zinc-500 leading-relaxed">
                                Sign in to view your recent purchases, track live delivery status, download invoices, and manage returns or support requests.
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Link
                                    href="/auth?redirect=/orders"
                                    className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-6 py-3 rounded-full shadow-xs transition"
                                >
                                    <span>Sign in to view orders</span>
                                    <ArrowRight size={15} />
                                </Link>
                                <Link
                                    href="/shop"
                                    className="inline-flex items-center gap-2 bg-zinc-100 hover:bg-zinc-200/70 text-zinc-800 text-sm font-medium px-6 py-3 rounded-full transition"
                                >
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>

                        <div className="md:col-span-2 bg-[#FAFAFA] border border-zinc-200/70 rounded-2xl p-5 space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="size-9 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-center text-orange-500 shrink-0">
                                    <Truck size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-zinc-900">Real-Time Tracking</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Check dispatch &amp; delivery updates anytime.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="size-9 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-center text-orange-500 shrink-0">
                                    <ShoppingBag size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-zinc-900">Instant Reorder</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Quickly view past items &amp; order summaries.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="size-9 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-center text-orange-500 shrink-0">
                                    <ShieldCheck size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-zinc-900">1-Click Issue Support</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Report delivery or payment issues in seconds.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-[70vh] mx-6">
            {orders.length > 0 ? (
                (
                    <div className="my-20 max-w-7xl mx-auto">
                        <PageTitle heading="My Orders" text={`Showing total ${orders.length} orders`} linkText={'Go to home'} />

                        <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                            <thead>
                                <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                                    <th className="text-left">Product</th>
                                    <th className="text-center">Total Price</th>
                                    <th className="text-left">Address</th>
                                    <th className="text-left">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <OrderItem order={order} key={order.id} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            ) : (
                <div className="min-h-[70vh] mx-6 flex items-center justify-center">
                    <div className="max-w-md w-full bg-white border border-zinc-200/80 rounded-3xl p-10 text-center shadow-2xs">
                        <div className="mx-auto size-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4">
                            <ShoppingBag size={26} />
                        </div>
                        <h2 className="text-xl font-bold text-zinc-900">No orders placed yet</h2>
                        <p className="text-sm text-zinc-500 mt-2">
                            Looks like you haven&apos;t ordered anything yet. Explore our latest electronics and deals.
                        </p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 mt-6 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-7 py-3 rounded-full transition"
                        >
                            <span>Start Shopping</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}