'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import { ArrowRight, LogOut, MapPin, Package, Plus, ShieldCheck, ShoppingBag, Trash2, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { logout } from '@/lib/features/auth/authSlice'
import { removeAddress, setDefaultAddress } from '@/lib/features/address/addressSlice'
import AddressModal from '@/components/cart/AddressModal'

export default function ProfilePage() {
    const dispatch = useDispatch()
    const { user, isAuthenticated, hydrated } = useSelector((state) => state.auth)
    const addresses = useSelector((state) => state.address.list)
    const [showAddressModal, setShowAddressModal] = useState(false)

    if (hydrated && !isAuthenticated) {
        return (
            <div className="min-h-[75vh] bg-[#FAFAFA] py-12 px-6">
                <div className="max-w-4xl mx-auto">
                    <p className="text-xs text-zinc-400 mb-4">
                        <Link href="/" className="hover:text-zinc-700">Home</Link>
                        <span className="mx-2">/</span>
                        <span className="text-zinc-700 font-medium">Your Account</span>
                    </p>

                    <div className="bg-white border border-zinc-200/80 rounded-3xl p-8 sm:p-12 shadow-2xs grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
                        <div className="md:col-span-3 space-y-4">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                                <User size={13} /> OneCart Account
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                                Your orders, addresses &amp; wishlist in one place
                            </h1>
                            <p className="text-sm text-zinc-500 leading-relaxed">
                                Sign in to manage your saved delivery addresses, track orders, and access faster checkout across devices.
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Link
                                    href="/auth?redirect=/profile"
                                    className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-6 py-3 rounded-full shadow-xs transition"
                                >
                                    <span>Sign in to your account</span>
                                    <ArrowRight size={15} />
                                </Link>
                                <Link
                                    href="/shop"
                                    className="inline-flex items-center gap-2 bg-zinc-100 hover:bg-zinc-200/70 text-zinc-800 text-sm font-medium px-6 py-3 rounded-full transition"
                                >
                                    Browse Store
                                </Link>
                            </div>
                        </div>

                        <div className="md:col-span-2 bg-[#FAFAFA] border border-zinc-200/70 rounded-2xl p-5 space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="size-9 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-center text-orange-500 shrink-0">
                                    <MapPin size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-zinc-900">Saved Addresses</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">1-click delivery selection at checkout.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="size-9 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-center text-orange-500 shrink-0">
                                    <Package size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-zinc-900">Order History</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Review past purchases &amp; payment status.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="size-9 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-center text-orange-500 shrink-0">
                                    <ShieldCheck size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-zinc-900">Priority Support</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Raise &amp; track issues with reference IDs.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-[70vh] bg-[#FAFAFA] py-12 px-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white border border-zinc-200/80 rounded-3xl p-7 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="size-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                            <User size={26} />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold text-zinc-900">{user?.name || 'Alex Morgan'}</h1>
                            <p className="text-sm text-zinc-500">{user?.email || 'alex@onecart.com'}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            dispatch(logout())
                            toast.success('Signed out')
                        }}
                        className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-4 py-2.5 rounded-full transition cursor-pointer"
                    >
                        <LogOut size={14} />
                        Sign Out
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-zinc-200/80 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-semibold text-zinc-900 flex items-center gap-2">
                                <MapPin size={17} className="text-orange-500" /> Saved Addresses ({addresses.length})
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowAddressModal(true)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700 bg-orange-50 px-3 py-1.5 rounded-full transition cursor-pointer"
                            >
                                <Plus size={14} /> Add New
                            </button>
                        </div>
                        <div className="space-y-3 text-sm text-zinc-600">
                            {addresses.length === 0 ? (
                                <p className="text-xs text-zinc-400 py-4 text-center border border-dashed border-zinc-200 rounded-xl">
                                    No saved addresses yet. Add one for faster checkout.
                                </p>
                            ) : (
                                addresses.map((addr, i) => (
                                    <div key={addr.id || i} className="bg-[#F7F7F8] rounded-xl p-3.5 border border-zinc-200/60 flex items-start justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium text-zinc-800">{addr.name}</p>
                                                {addr.label && (
                                                    <span className="text-[10px] font-medium bg-white border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded-full">
                                                        {addr.label}
                                                    </span>
                                                )}
                                                {addr.isDefault && (
                                                    <span className="text-[10px] font-semibold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                {addr.street}, {addr.city}, {addr.state} {addr.zip}, {addr.country || 'India'}
                                            </p>
                                            {addr.phone && <p className="text-xs text-zinc-400 mt-0.5">{addr.phone}</p>}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {!addr.isDefault && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        dispatch(setDefaultAddress(addr.id || i))
                                                        toast.success('Default address updated')
                                                    }}
                                                    className="text-[11px] font-medium text-zinc-600 hover:text-orange-600 cursor-pointer"
                                                >
                                                    Set Default
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    dispatch(removeAddress(addr.id || i))
                                                    toast.success('Address removed')
                                                }}
                                                className="text-zinc-400 hover:text-rose-500 p-1 transition cursor-pointer"
                                                aria-label="Remove address"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 flex flex-col justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-zinc-900 mb-2">Quick Actions</h2>
                            <p className="text-xs text-zinc-500 mb-4">Manage your orders and explore the store.</p>
                        </div>
                        <div className="space-y-3">
                            <Link href="/orders" className="w-full flex items-center justify-between bg-[#F7F7F8] hover:bg-zinc-100 px-4 py-3 rounded-xl text-sm font-medium text-zinc-800 transition">
                                <span className="flex items-center gap-2"><Package size={16} className="text-orange-500" /> View Order History</span>
                                <span className="text-xs text-zinc-400">→</span>
                            </Link>
                            <Link href="/shop" className="w-full flex items-center justify-between bg-[#F7F7F8] hover:bg-zinc-100 px-4 py-3 rounded-xl text-sm font-medium text-zinc-800 transition">
                                <span className="flex items-center gap-2"><ShoppingBag size={16} className="text-orange-500" /> Continue Shopping</span>
                                <span className="text-xs text-zinc-400">→</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}
        </div>
    )
}
