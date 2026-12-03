'use client'
import BestSelling from "@/components/home/BestSelling";
import Hero from "@/components/home/Hero";
import Newsletter from "@/components/home/Newsletter";
import LatestProducts from "@/components/home/LatestProducts";

export default function Home() {
    return (
        <div className="bg-[#FAFAFA]">
            <Hero />
            <LatestProducts />
            <Newsletter />
            <BestSelling />
        </div>
    );
}
