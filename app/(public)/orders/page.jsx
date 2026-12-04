'use client'
import PageTitle from "@/components/ui/PageTitle"
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";
import { Lock } from "lucide-react";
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
            <div className="min-h-[65vh] mx-6 flex items-center justify-center">
                <div className="max-w-md w-full bg-white border border-zinc-200/80 rounded-3xl p-8 text-center shadow-xs">
                    <div className="mx-auto size-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4">
                        <Lock size={22} />
                    </div>
                    <h1 className="text-xl font-semibold text-zinc-900">Authentication Required</h1>
                    <p className="text-sm text-zinc-500 mt-2">
                        Please sign in to your OneCart account to view and track your orders.
                    </p>
                    <Link
                        href="/auth?redirect=/orders"
                        className="inline-block mt-6 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-7 py-2.5 rounded-full transition"
                    >
                        Sign In to Continue
                    </Link>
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
                <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">You have no orders</h1>
                </div>
            )}
        </div>
    )
}