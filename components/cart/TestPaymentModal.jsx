'use client';
import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Lock, Smartphone, X, AlertTriangle } from 'lucide-react';
import { CURRENCY, formatPrice } from '@/lib/utils';

const PAYMENT_TABS = [
    { id: 'upi', label: 'UPI / GPay', icon: Smartphone },
    { id: 'card', label: 'Card', icon: CreditCard },
    { id: 'netbanking', label: 'Netbanking', icon: Landmark },
];

export default function TestPaymentModal({ isOpen, amount, orderId, onSuccess, onFailure, onCancel }) {
    const [activeTab, setActiveTab] = useState('upi');
    const [upiId, setUpiId] = useState('customer@okaxis');
    const [selectedBank, setSelectedBank] = useState('HDFC Bank');
    const [processing, setProcessing] = useState(false);

    if (!isOpen) return null;

    const handlePay = async () => {
        setProcessing(true);
        try {
            await onSuccess();
        } finally {
            setProcessing(false);
        }
    };

    const handleFail = async () => {
        setProcessing(true);
        try {
            await onFailure();
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden">
                {/* Razorpay-style Header */}
                <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-base tracking-tight">OneCart Pay</span>
                            <span className="text-[10px] font-semibold uppercase bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                                Test Mode
                            </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5 truncate max-w-[260px]">
                            Order: {orderId}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-[10px] text-slate-400 uppercase">Amount</p>
                            <p className="text-base font-bold">{CURRENCY}{formatPrice(amount)}</p>
                        </div>
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={processing}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition"
                            aria-label="Close payment modal"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Method Tabs */}
                <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50">
                    {PAYMENT_TABS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setActiveTab(id)}
                            className={`flex items-center justify-center gap-1.5 py-3 text-xs font-medium border-b-2 transition ${
                                activeTab === id
                                    ? 'border-orange-500 text-orange-600 bg-white'
                                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                            }`}
                        >
                            <Icon size={14} />
                            <span>{label}</span>
                        </button>
                    ))}
                </div>

                {/* Tab Body */}
                <div className="p-5 space-y-4">
                    {activeTab === 'upi' && (
                        <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                                {['Google Pay', 'PhonePe', 'Paytm'].map((app) => (
                                    <button
                                        key={app}
                                        type="button"
                                        onClick={() => setUpiId(`${app.toLowerCase().replace(/\s+/g, '')}@okicici`)}
                                        className="border border-zinc-200 hover:border-orange-400 rounded-xl py-2 px-2 text-xs font-medium text-zinc-700 transition"
                                    >
                                        {app}
                                    </button>
                                ))}
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-500 mb-1">UPI ID / VPA</label>
                                <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="name@okaxis"
                                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg outline-none focus:border-orange-500"
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'card' && (
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs text-zinc-500 mb-1">Test Card Number</label>
                                <input
                                    type="text"
                                    readOnly
                                    value="4111  1111  1111  1111"
                                    className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-700"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-zinc-500 mb-1">Expiry</label>
                                    <input
                                        type="text"
                                        readOnly
                                        value="12/29"
                                        className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-700"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-zinc-500 mb-1">CVV</label>
                                    <input
                                        type="text"
                                        readOnly
                                        value="123"
                                        className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-700"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'netbanking' && (
                        <div className="grid grid-cols-2 gap-2">
                            {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map((bank) => (
                                <button
                                    key={bank}
                                    type="button"
                                    onClick={() => setSelectedBank(bank)}
                                    className={`border rounded-xl py-2.5 px-3 text-xs font-medium text-left transition ${
                                        selectedBank === bank
                                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                                            : 'border-zinc-200 text-zinc-700 hover:border-zinc-300'
                                    }`}
                                >
                                    {bank}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 pt-1">
                        <Lock size={12} />
                        <span>Sandbox checkout — no real money will be charged.</span>
                    </div>

                    <div className="flex gap-2.5 pt-1">
                        <button
                            type="button"
                            disabled={processing}
                            onClick={handlePay}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl transition cursor-pointer"
                        >
                            <CheckCircle2 size={16} />
                            <span>{processing ? 'Processing...' : `Pay ${CURRENCY}${formatPrice(amount)}`}</span>
                        </button>
                        <button
                            type="button"
                            disabled={processing}
                            onClick={handleFail}
                            className="flex items-center justify-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold px-3 py-2.5 rounded-xl transition cursor-pointer"
                            title="Simulate a payment failure for AIOps testing"
                        >
                            <AlertTriangle size={14} />
                            <span>Fail</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
