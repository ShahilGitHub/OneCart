import { Star } from "lucide-react";
import React from "react";

const Rating = ({ value = 4, sizeClass = "size-3.5", activeColor = "text-amber-400" }) => {
    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
                <Star
                    key={i}
                    className={`shrink-0 ${sizeClass} fill-current ${value > i ? activeColor : "text-zinc-200"}`}
                />
            ))}
        </div>
    );
};

export default Rating;
