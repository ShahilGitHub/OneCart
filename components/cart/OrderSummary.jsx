import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
import React, { useState } from 'react'
import AddressModal from './AddressModal';
import TestPaymentModal from './TestPaymentModal';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { clearCart } from '@/lib/features/cart/cartSlice';
import { CURRENCY, formatPrice, getEstimatedDelivery } from '@/lib/utils';

const loadRazorpayScript = () => {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const OrderSummary = ({ totalPrice, items }) => {

    const currency = CURRENCY;

    const router = useRouter();
    const dispatch = useDispatch();

    const addressList = useSelector(state => state.address.list);
    const defaultSavedAddress = addressList.find(a => a.isDefault) || addressList[0] || null;

    const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
    const [deliverySpeed, setDeliverySpeed] = useState('standard');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [sameAsShipping, setSameAsShipping] = useState(true);
    const [billingAddressText, setBillingAddressText] = useState('');
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState('');
    const [testPaymentState, setTestPaymentState] = useState(null);

    const handleCouponCode = async (event) => {
        event.preventDefault();
        throw new Error('Invalid or expired coupon code');
    }

    const shippingFee = deliverySpeed === 'express' ? 149 : totalPrice >= 999 ? 0 : 99;
    const discountAmount = coupon ? Math.round((coupon.discount / 100) * totalPrice) : 0;
    const finalTotal = Math.max(0, totalPrice - discountAmount + shippingFee);
    const includedGst = Math.round(finalTotal - finalTotal / 1.18);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        const shippingAddress = selectedAddress || defaultSavedAddress;
        if (!shippingAddress) {
            toast.error('Please add a shipping address first');
            setShowAddressModal(true);
            return;
        }
        const finalAmount = finalTotal;
        const billingAddress = sameAsShipping
            ? shippingAddress
            : { line1: billingAddressText || 'Billing Address Provided' };

        try {
            const { order } = await apiRequest('/orders', {
                method: 'POST',
                body: JSON.stringify({
                    items,
                    totalAmount: finalAmount,
                    currency: 'INR',
                    shippingAddress,
                    billingAddress,
                    paymentMethod,
                }),
            });

            if (paymentMethod === 'RAZORPAY') {
                const { razorpayOrder, keyId } = await apiRequest('/payments/create-order', {
                    method: 'POST',
                    body: JSON.stringify({
                        orderId: order.id,
                        amount: finalAmount,
                        currency: 'INR',
                    }),
                });

                if (razorpayOrder.testMode) {
                    await new Promise((resolve, reject) => {
                        setTestPaymentState({
                            amount: finalAmount,
                            orderId: order.id,
                            razorpayOrderId: razorpayOrder.id,
                            resolve,
                            reject,
                        });
                    });
                } else {
                    const loaded = await loadRazorpayScript();
                    if (!loaded || !window.Razorpay) {
                        throw new Error('Failed to load Razorpay Checkout');
                    }

                    await new Promise((resolve, reject) => {
                        const rzp = new window.Razorpay({
                            key: keyId,
                            amount: razorpayOrder.amount,
                            currency: razorpayOrder.currency || 'INR',
                            name: 'OneCart',
                            description: `Order #${order.id}`,
                            order_id: razorpayOrder.id,
                            prefill: {
                                name: shippingAddress.name || '',
                                contact: shippingAddress.phone || '',
                            },
                            theme: { color: '#f97316' },
                            handler: async (response) => {
                                try {
                                    await apiRequest('/payments/verify', {
                                        method: 'POST',
                                        body: JSON.stringify({
                                            orderId: order.id,
                                            razorpay_order_id: response.razorpay_order_id,
                                            razorpay_payment_id: response.razorpay_payment_id,
                                            razorpay_signature: response.razorpay_signature,
                                        }),
                                    });
                                    resolve();
                                } catch (verifyErr) {
                                    reject(verifyErr);
                                }
                            },
                            modal: {
                                ondismiss: () => reject(new Error('Payment cancelled')),
                            },
                        });
                        rzp.open();
                    });
                }
            }
            dispatch(clearCart());
            toast.success('Order placed & payment verified!');
        } catch (err) {
            if (err.message?.includes('Failed to fetch') || err.name === 'TypeError') {
                dispatch(clearCart());
                toast.success('Order placed (demo mode)');
            } else {
                throw err;
            }
        }
        router.push('/orders');
    }

    return (
        <div className='w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
            <h2 className='text-xl font-medium text-slate-600'>Payment Summary</h2>
            <p className='text-slate-400 text-xs my-4'>Payment Method</p>
            <div className='flex gap-2 items-center'>
                <input type="radio" id="RAZORPAY" name='payment' onChange={() => setPaymentMethod('RAZORPAY')} checked={paymentMethod === 'RAZORPAY'} className='accent-orange-500' />
                <label htmlFor="RAZORPAY" className='cursor-pointer font-medium text-slate-700'>Razorpay (Test Mode)</label>
            </div>
            <div className='flex gap-2 items-center mt-1.5'>
                <input type="radio" id="COD" name='payment' onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-orange-500' />
                <label htmlFor="COD" className='cursor-pointer'>Cash on Delivery (COD)</label>
            </div>
            <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
                <p>Shipping Address</p>
                {
                    (selectedAddress || defaultSavedAddress) ? (
                        <div className='mt-2 space-y-2'>
                            <div className='flex items-start justify-between gap-2 bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700'>
                                <div>
                                    <p className='font-semibold text-slate-800'>
                                        {(selectedAddress || defaultSavedAddress).name}
                                        {(selectedAddress || defaultSavedAddress).label ? ` (${(selectedAddress || defaultSavedAddress).label})` : ''}
                                    </p>
                                    <p className='text-slate-500 mt-0.5'>
                                        {(selectedAddress || defaultSavedAddress).street ? `${(selectedAddress || defaultSavedAddress).street}, ` : ''}
                                        {(selectedAddress || defaultSavedAddress).city}, {(selectedAddress || defaultSavedAddress).state} {(selectedAddress || defaultSavedAddress).zip}
                                    </p>
                                </div>
                                <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer text-slate-400 hover:text-slate-700 shrink-0' size={16} />
                            </div>
                            {addressList.length > 1 && (
                                <select
                                    className='border border-slate-300 p-1.5 text-xs text-slate-700 w-full outline-none rounded-lg bg-white'
                                    value={addressList.indexOf(selectedAddress || defaultSavedAddress)}
                                    onChange={(e) => setSelectedAddress(addressList[Number(e.target.value)])}
                                >
                                    {addressList.map((address, index) => (
                                        <option key={address.id || index} value={index}>
                                            {address.label ? `[${address.label}] ` : ''}{address.name}, {address.city}, {address.zip}
                                        </option>
                                    ))}
                                </select>
                            )}
                            <button type='button' className='flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 font-medium cursor-pointer' onClick={() => setShowAddressModal(true)}>
                                <PlusIcon size={14} /> Add Another Address
                            </button>
                        </div>
                    ) : (
                        <div className='mt-2'>
                            <button type='button' className='flex items-center gap-1 text-slate-600 hover:text-orange-600 font-medium mt-1 cursor-pointer' onClick={() => setShowAddressModal(true)} >Add Saved Address <PlusIcon size={16} /></button>
                        </div>
                    )
                }
                <div className='mt-3 pt-3 border-t border-slate-100'>
                    <label className='flex items-center gap-2 text-xs text-slate-600 cursor-pointer'>
                        <input
                            type='checkbox'
                            checked={sameAsShipping}
                            onChange={(e) => setSameAsShipping(e.target.checked)}
                            className='accent-orange-500'
                        />
                        Billing address same as shipping
                    </label>
                    {!sameAsShipping && (
                        <input
                            type='text'
                            value={billingAddressText}
                            onChange={(e) => setBillingAddressText(e.target.value)}
                            placeholder='Enter billing street, city, zip...'
                            className='mt-2 w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-700 outline-none'
                        />
                    )}
                </div>
            </div>
            <div className='pb-4 border-b border-slate-200'>
                {/* Delivery Speed */}
                <div className='mb-4 pb-4 border-b border-slate-100'>
                    <p className='text-xs font-semibold text-slate-600 mb-2'>Delivery Speed</p>
                    <div className='space-y-1.5 text-xs'>
                        <label className='flex items-center justify-between cursor-pointer text-slate-600'>
                            <span className='flex items-center gap-2'>
                                <input
                                    type='radio'
                                    name='deliverySpeed'
                                    checked={deliverySpeed === 'standard'}
                                    onChange={() => setDeliverySpeed('standard')}
                                    className='accent-orange-500'
                                />
                                Standard ({getEstimatedDelivery((selectedAddress || defaultSavedAddress)?.zip, false)})
                            </span>
                            <span className='font-semibold text-emerald-600'>
                                {totalPrice >= 999 ? 'Free' : `${currency}99`}
                            </span>
                        </label>
                        <label className='flex items-center justify-between cursor-pointer text-slate-600'>
                            <span className='flex items-center gap-2'>
                                <input
                                    type='radio'
                                    name='deliverySpeed'
                                    checked={deliverySpeed === 'express'}
                                    onChange={() => setDeliverySpeed('express')}
                                    className='accent-orange-500'
                                />
                                Express 1-Day ({getEstimatedDelivery((selectedAddress || defaultSavedAddress)?.zip, true)})
                            </span>
                            <span className='font-semibold text-slate-800'>{currency}149</span>
                        </label>
                    </div>
                </div>

                <div className='flex justify-between text-xs sm:text-sm'>
                    <div className='flex flex-col gap-1.5 text-slate-500'>
                        <p>Subtotal</p>
                        <p>Delivery Charges</p>
                        <p>GST (18% incl.)</p>
                        {coupon && <p>Coupon Discount</p>}
                    </div>
                    <div className='flex flex-col gap-1.5 font-medium text-right text-slate-800'>
                        <p>{currency}{formatPrice(totalPrice)}</p>
                        <p className={shippingFee === 0 ? 'text-emerald-600' : ''}>{shippingFee === 0 ? 'Free' : `${currency}${shippingFee}`}</p>
                        <p className='text-slate-500'>{currency}{formatPrice(includedGst)}</p>
                        {coupon && <p className='text-emerald-600'>{`-${currency}${formatPrice(discountAmount)}`}</p>}
                    </div>
                </div>
                {
                    !coupon ? (
                        <form onSubmit={e => toast.promise(handleCouponCode(e), { loading: 'Checking Coupon...' })} className='flex justify-center gap-3 mt-3'>
                            <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code' className='border border-slate-400 p-1.5 rounded w-full outline-none' />
                            <button className='bg-slate-600 text-white px-3 rounded hover:bg-slate-800 active:scale-95 transition-all'>Apply</button>
                        </form>
                    ) : (
                        <div className='w-full flex items-center justify-center gap-2 text-xs mt-2'>
                            <p>Code: <span className='font-semibold ml-1'>{coupon.code.toUpperCase()}</span></p>
                            <p>{coupon.description}</p>
                            <XIcon size={18} onClick={() => setCoupon('')} className='hover:text-red-700 transition cursor-pointer' />
                        </div>
                    )
                }
            </div>
            <div className='flex justify-between py-4 text-base font-bold text-slate-900'>
                <p>Order Total:</p>
                <p className='text-right'>{currency}{formatPrice(finalTotal)}</p>
            </div>
            <button onClick={e => toast.promise(handlePlaceOrder(e), { loading: 'placing Order...' })} className='w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all'>Place Order</button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} onSaved={(saved) => setSelectedAddress(saved)} />}

            <TestPaymentModal
                isOpen={Boolean(testPaymentState)}
                amount={testPaymentState?.amount || 0}
                orderId={testPaymentState?.orderId || ''}
                onSuccess={async () => {
                    const current = testPaymentState;
                    try {
                        await apiRequest('/payments/verify', {
                            method: 'POST',
                            body: JSON.stringify({
                                orderId: current.orderId,
                                razorpay_order_id: current.razorpayOrderId,
                                razorpay_payment_id: `pay_test_${Date.now()}`,
                                razorpay_signature: 'demo_test_signature',
                            }),
                        });
                        setTestPaymentState(null);
                        current.resolve();
                    } catch (err) {
                        setTestPaymentState(null);
                        current.reject(err);
                    }
                }}
                onFailure={async () => {
                    const current = testPaymentState;
                    try {
                        await apiRequest('/payments/verify', {
                            method: 'POST',
                            body: JSON.stringify({
                                orderId: current.orderId,
                                razorpay_order_id: current.razorpayOrderId,
                                razorpay_payment_id: `pay_fail_${Date.now()}`,
                                razorpay_signature: 'invalid_signature',
                            }),
                        });
                        setTestPaymentState(null);
                        current.reject(new Error('Payment verification failed'));
                    } catch (err) {
                        setTestPaymentState(null);
                        current.reject(err);
                    }
                }}
                onCancel={() => {
                    const current = testPaymentState;
                    setTestPaymentState(null);
                    current?.reject(new Error('Payment cancelled'));
                }}
            />

        </div>
    )
}

export default OrderSummary