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
