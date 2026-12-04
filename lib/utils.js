export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹';

/**
 * Formats a numeric price in Indian numbering format (e.g., 1,19,900).
 */
export const formatPrice = (amount) => {
    const num = Number(amount || 0);
    return num.toLocaleString('en-IN');
};

/**
 * Computes the rounded average rating (0-5) from a product's rating array.
 */
export const getAverageRating = (ratings = []) => {
    if (!Array.isArray(ratings) || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, item) => acc + (item?.rating || 0), 0);
    return Math.round(sum / ratings.length);
};

/**
 * Computes the formatted average rating (e.g. "4.7") from a product's rating array.
 */
export const getExactAverageRating = (ratings = []) => {
    if (!Array.isArray(ratings) || ratings.length === 0) return '0.0';
    const sum = ratings.reduce((acc, item) => acc + (item?.rating || 0), 0);
    return (sum / ratings.length).toFixed(1);
};

/**
 * Computes the integer discount percentage when MRP exceeds selling price.
 */
export const getDiscountPercent = (mrp, price) => {
    if (!mrp || !price || mrp <= price) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
};

const KNOWN_BRANDS = [
    ['Apple', ['Apple', 'iPhone', 'MacBook', 'AirPods']],
    ['Sony', ['Sony', 'PlayStation', 'PS5']],
    ['Samsung', ['Samsung', 'Galaxy']],
    ['OnePlus', ['OnePlus']],
    ['Xiaomi', ['Xiaomi', 'Mi ']],
    ['Logitech', ['Logitech']],
    ['JBL', ['JBL']],
    ['boAt', ['boAt']],
    ['Noise', ['Noise']],
    ['Fastrack', ['Fastrack']],
    ['HyperX', ['HyperX']],
    ['Dell', ['Dell']],
    ['HP', ['HP ']],
    ['Lenovo', ['Lenovo']],
    ['Canon', ['Canon']],
    ['DJI', ['DJI']],
    ['Xbox', ['Xbox']],
    ['Nintendo', ['Nintendo']],
    ['Meta', ['Meta']],
    ['Vivo', ['Vivo']],
    ['Nothing', ['Nothing']],
    ['Google', ['Google', 'Pixel']],
    ['TP-Link', ['TP-Link', 'Tapo']],
    ['Urbanista', ['Urbanista']],
    ['Panasonic', ['Panasonic']],
    ['Beats', ['Beats']],
    ['Mobvoi', ['Mobvoi', 'TicWatch']],
    ['YUNZII', ['YUNZII']],
];

/**
 * Extracts a consistent, accurate brand name from a product record.
 */
export const getBrandName = (product) => {
    if (product?.brand) return product.brand;
    const name = product?.name || '';
    for (const [brand, keywords] of KNOWN_BRANDS) {
        if (keywords.some((kw) => name.toLowerCase().includes(kw.toLowerCase()))) {
            return brand;
        }
    }
    return name.split(' ')[0] || 'OneCart';
};

/**
 * Returns an estimated delivery date string based on Indian PIN code and speed.
 */
export const getEstimatedDelivery = (pincode = '', express = false) => {
    const clean = String(pincode).trim();
    const isMetro = /^[1456]/.test(clean);
    const daysToAdd = express ? 1 : isMetro ? 2 : 4;
    const target = new Date();
    target.setDate(target.getDate() + daysToAdd);
    return target.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    });
};
