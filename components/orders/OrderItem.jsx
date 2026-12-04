'use client'
import Image from "next/image";
import { DotIcon } from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";
import Rating from "@/components/ui/Rating";
import { useState } from "react";
import RatingModal from "./RatingModal";
import { CURRENCY, formatPrice } from "@/lib/utils";
import { assets } from "@/assets/assets";

const OrderItem = ({ order }) => {

    const currency = CURRENCY;
    const [ratingModal, setRatingModal] = useState(null);

    const { ratings } = useSelector(state => state.rating);
    const catalogProducts = useSelector(state => state.product.list);

    const orderItems = order?.orderItems || order?.items || [];
    const address = order?.address || order?.shipping_address || {};
    const totalAmount = order?.total ?? order?.total_amount ?? 0;
    const createdDate = order?.createdAt || order?.created_at || new Date().toISOString();
    const statusText = (order?.status || 'PROCESSING').toUpperCase();

    return (
        <>
            <tr className="text-sm">
                <td className="text-left">
                    <div className="flex flex-col gap-6">
                        {orderItems.map((item, index) => {
                            const productId = item?.product?.id || item?.id;
                            const catalogMatch = catalogProducts.find(p => p.id === productId);
                            const productName = item?.product?.name || item?.name || catalogMatch?.name || 'Product';
                            const productImage = item?.product?.images?.[0] || item?.images?.[0] || catalogMatch?.images?.[0] || assets.product_img1;
                            const unitPrice = item?.price ?? item?.unit_price ?? 0;

                            return (
                                <div key={index} className="flex items-center gap-4">
                                    <div className="w-20 aspect-square bg-slate-100 flex items-center justify-center rounded-md overflow-hidden">
                                        <Image
                                            className="h-14 w-auto object-contain"
                                            src={productImage}
                                            alt={productName}
                                            width={50}
                                            height={50}
                                        />
                                    </div>
                                    <div className="flex flex-col justify-center text-sm">
                                        <p className="font-medium text-slate-600 text-base">{productName}</p>
                                        <p>{currency}{formatPrice(unitPrice)} Qty : {item?.quantity || 1} </p>
                                        <p className="mb-1 text-xs text-slate-400">{new Date(createdDate).toDateString()}</p>
                                        <div>
                                            {ratings.find(rating => order.id === rating.orderId && productId === rating.productId)
                                                ? <Rating value={ratings.find(rating => order.id === rating.orderId && productId === rating.productId).rating} />
                                                : <button onClick={() => setRatingModal({ orderId: order.id, productId })} className={`text-green-500 hover:bg-green-50 transition ${statusText !== "DELIVERED" && 'hidden'}`}>Rate Product</button>
                                            }
                                        </div>
                                        {ratingModal && <RatingModal ratingModal={ratingModal} setRatingModal={setRatingModal} />}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </td>

                <td className="text-center max-md:hidden font-medium text-slate-700">{currency}{formatPrice(totalAmount)}</td>

                <td className="text-left max-md:hidden">
                    <p>{address.name || 'Customer'}{address.street ? `, ${address.street}` : ''}</p>
                    <p>{[address.city, address.state, address.zip, address.country].filter(Boolean).join(', ')}</p>
                    {address.phone && <p>{address.phone}</p>}
                </td>

                <td className="text-left space-y-2 text-sm max-md:hidden">
                    <div
                        className={`flex items-center justify-center gap-1 rounded-full p-1 px-2.5 capitalize ${statusText === 'CONFIRMED' || statusText === 'PROCESSING'
                            ? 'text-amber-600 bg-amber-100'
                            : statusText === 'DELIVERED' || statusText === 'PAID'
                                ? 'text-green-600 bg-green-100'
                                : 'text-slate-600 bg-slate-100'
                            }`}
                    >
                        <DotIcon size={10} className="scale-250" />
                        {statusText.split('_').join(' ').toLowerCase()}
                    </div>
                    <Link
                        href={`/support?orderId=${order.id}`}
                        className="inline-block text-xs font-medium text-orange-500 hover:underline mt-1"
                    >
                        Report Issue
                    </Link>
                </td>
            </tr>
            {/* Mobile */}
            <tr className="md:hidden">
                <td colSpan={5}>
                    <p>{address.name || 'Customer'}{address.street ? `, ${address.street}` : ''}</p>
                    <p>{[address.city, address.state, address.zip, address.country].filter(Boolean).join(', ')}</p>
                    {address.phone && <p>{address.phone}</p>}
                    <br />
                    <div className="flex items-center justify-between gap-2">
                        <span className='text-center px-4 py-1.5 rounded bg-green-100 text-green-700 capitalize text-xs'>
                            {statusText.replace(/_/g, ' ').toLowerCase()}
                        </span>
                        <Link
                            href={`/support?orderId=${order.id}`}
                            className="text-xs font-medium text-orange-500 hover:underline"
                        >
                            Report Issue
                        </Link>
                    </div>
                </td>
            </tr>
            <tr>
                <td colSpan={4}>
                    <div className="border-b border-slate-300 w-6/7 mx-auto" />
                </td>
            </tr>
        </>
    )
}

export default OrderItem