'use client'
import ProductDescription from "@/components/product/ProductDescription";
import ProductDetails from "@/components/product/ProductDetails";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingCart, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { recordProductView } from "@/lib/features/product/productSlice";
import { addToCart } from "@/lib/features/cart/cartSlice";
import { CURRENCY, formatPrice } from "@/lib/utils";

export default function Product() {
    const { productId } = useParams();
    const dispatch = useDispatch();
    const [product, setProduct] = useState();
    const products = useSelector(state => state.product.list);

    useEffect(() => {
        if (products.length > 0) {
            const found = products.find((p) => p.id === productId);
            setProduct(found);
            if (found) {
                dispatch(recordProductView(found.id));
            }
        }
        window.scrollTo(0, 0);
    }, [productId, products, dispatch]);

    const relatedProducts = useMemo(() => {
        if (!product) return [];
        return products
            .filter((p) => p.id !== product.id && p.category === product.category)
            .slice(0, 4);
    }, [product, products]);

    const bundleItems = useMemo(() => {
        if (!product) return [];
        const extras = products
            .filter((p) => p.id !== product.id && p.category !== product.category)
            .slice(0, 2);
        return [product, ...extras];
    }, [product, products]);

    const bundleTotal = bundleItems.reduce((sum, item) => sum + (item.price || 0), 0);

    const handleAddBundle = () => {
        bundleItems.forEach((item) => dispatch(addToCart({ productId: item.id })));
        toast.success(`Added ${bundleItems.length} bundle items to cart!`);
    };

    return (
        <div className="bg-[#FAFAFA] py-8 px-6">
            <div className="max-w-7xl mx-auto space-y-12">

                {/* Breadcrumbs */}
                <nav className="text-xs text-zinc-500 flex items-center gap-2 flex-wrap">
                    <Link href="/" className="hover:text-zinc-900">Home</Link>
                    <span>/</span>
                    <Link href="/shop" className="hover:text-zinc-900">Shop</Link>
                    {product?.category && (
                        <>
                            <span>/</span>
                            <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-zinc-900">
                                {product.category}
                            </Link>
                        </>
                    )}
                    {product?.name && (
                        <>
                            <span>/</span>
                            <span className="text-zinc-800 font-medium truncate max-w-xs">{product.name}</span>
                        </>
                    )}
                </nav>

                {/* Product Details */}
                {product && (<ProductDetails product={product} />)}

                {/* Frequently Bought Together */}
                {product && bundleItems.length > 1 && (
                    <section className="bg-white border border-zinc-200/80 rounded-2xl p-6">
                        <h2 className="text-lg font-bold text-zinc-900 mb-4">Frequently Bought Together</h2>
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                                {bundleItems.map((item, idx) => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        {idx > 0 && <Plus size={18} className="text-zinc-400 shrink-0" />}
                                        <Link href={`/product/${item.id}`} className="flex items-center gap-3 bg-[#F7F7F8] border border-zinc-200/70 rounded-xl p-3 hover:border-orange-300 transition max-w-[230px]">
                                            <Image src={item.images[0]} alt={item.name} width={48} height={48} className="size-12 object-contain mix-blend-multiply shrink-0" />
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold text-zinc-800 truncate">{item.name}</p>
                                                <p className="text-xs font-bold text-orange-600 mt-0.5">{CURRENCY}{formatPrice(item.price)}</p>
                                            </div>
                                        </Link>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center gap-4 lg:border-l lg:border-zinc-200 lg:pl-6 shrink-0">
                                <div>
                                    <p className="text-xs text-zinc-500">Total for {bundleItems.length} items</p>
                                    <p className="text-xl font-bold text-zinc-900">{CURRENCY}{formatPrice(bundleTotal)}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddBundle}
                                    className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-orange-500 text-white text-xs font-semibold px-5 py-3 rounded-xl transition cursor-pointer"
                                >
                                    <ShoppingCart size={15} />
                                    <span>Add All to Cart</span>
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* Description, Specifications & Reviews */}
                {product && (<ProductDescription product={product} />)}

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <section className="pt-4 pb-8">
                        <h2 className="text-xl font-bold text-zinc-900 mb-5">Related in {product.category}</h2>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                            {relatedProducts.map((rel) => (
                                <ProductCard key={rel.id} product={rel} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}