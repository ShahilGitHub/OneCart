import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
import React, { useState } from 'react'
import AddressModal from './AddressModal';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { couponDummyData } from '@/assets/assets';
import { clearCart } from '@/lib/features/cart/cartSlice';
import { CURRENCY } from '@/lib/utils';

const OrderSummary = ({ totalPrice, items }) => {

    const currency = CURRENCY;

    const router = useRouter();
    const dispatch = useDispatch();

    const addressList = useSelector(state => state.address.list);

    const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [sameAsShipping, setSameAsShipping] = useState(true);
    const [billingAddressText, setBillingAddressText] = useState('');
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState('');

    const handleCouponCode = async (event) => {
        event.preventDefault();
        const found = couponDummyData.find(c => c.code.toUpperCase() === couponCodeInput.trim().toUpperCase());
        if (!found) {
            throw new Error('Invalid coupon code');
        }
        setCoupon(found);
        toast.success(`Coupon ${found.code} applied!`);
    }

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        const finalAmount = coupon ? Number((totalPrice - (coupon.discount / 100 * totalPrice)).toFixed(2)) : totalPrice;
        const shippingAddress = selectedAddress || addressList[0] || { name: 'Demo Customer', city: 'Bengaluru', state: 'KA', zip: '560001' };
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
                const { razorpayOrder } = await apiRequest('/payments/create-order', {
                    method: 'POST',
                    body: JSON.stringify({
                        orderId: order.id,
                        amount: finalAmount,
                        currency: 'INR',
                    }),
                });

                await apiRequest('/payments/verify', {
                    method: 'POST',
                    body: JSON.stringify({
                        orderId: order.id,
                        razorpay_order_id: razorpayOrder.id,
                        razorpay_payment_id: `pay_test_${Date.now()}`,
                        razorpay_signature: 'demo_test_signature',
                    }),
                });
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
                    selectedAddress ? (
                        <div className='flex gap-2 items-center'>
                            <p>{selectedAddress.name}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.zip}</p>
                            <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer' size={18} />
                        </div>
                    ) : (
                        <div>
                            {
                                addressList.length > 0 && (
                                    <select className='border border-slate-400 p-2 w-full my-3 outline-none rounded' onChange={(e) => setSelectedAddress(addressList[e.target.value])} >
                                        <option value="">Select Address</option>
                                        {
                                            addressList.map((address, index) => (
                                                <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
                                            ))
                                        }
                                    </select>
                                )
                            }
                            <button className='flex items-center gap-1 text-slate-600 mt-1' onClick={() => setShowAddressModal(true)} >Add Address <PlusIcon size={18} /></button>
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
                <div className='flex justify-between'>
                    <div className='flex flex-col gap-1 text-slate-400'>
                        <p>Subtotal:</p>
                        <p>Shipping:</p>
                        {coupon && <p>Coupon:</p>}
                    </div>
                    <div className='flex flex-col gap-1 font-medium text-right'>
                        <p>{currency}{totalPrice.toLocaleString()}</p>
                        <p>Free</p>
                        {coupon && <p>{`-${currency}${(coupon.discount / 100 * totalPrice).toFixed(2)}`}</p>}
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
            <div className='flex justify-between py-4'>
                <p>Total:</p>
                <p className='font-medium text-right'>{currency}{coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)).toFixed(2) : totalPrice.toLocaleString()}</p>
            </div>
            <button onClick={e => toast.promise(handlePlaceOrder(e), { loading: 'placing Order...' })} className='w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all'>Place Order</button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}

        </div>
    )
}

export default OrderSummary