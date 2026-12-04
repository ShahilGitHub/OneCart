import { createSlice } from '@reduxjs/toolkit'

const CART_STORAGE_KEY = 'onecart_cart_state'

const persistCart = (state) => {
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({
                total: state.total,
                cartItems: state.cartItems,
                cartMeta: state.cartMeta,
                savedForLater: state.savedForLater,
            }))
        } catch {
            // ignore storage errors
        }
    }
}

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        cartItems: {},
        cartMeta: {},
        savedForLater: [],
        hydrated: false,
    },
    reducers: {
        hydrateCart: (state) => {
            if (typeof window !== 'undefined') {
                try {
                    const raw = localStorage.getItem(CART_STORAGE_KEY)
                    if (raw) {
                        const parsed = JSON.parse(raw)
                        if (parsed && typeof parsed.cartItems === 'object') {
                            state.cartItems = parsed.cartItems
                            state.cartMeta = parsed.cartMeta && typeof parsed.cartMeta === 'object' ? parsed.cartMeta : {}
                            state.total = Object.values(parsed.cartItems).reduce((sum, qty) => sum + Number(qty || 0), 0)
                            state.savedForLater = Array.isArray(parsed.savedForLater) ? parsed.savedForLater : []
                        }
                    }
                } catch {
                    // ignore invalid JSON
                }
            }
            state.hydrated = true
        },
        addToCart: (state, action) => {
            const { productId, quantity = 1, variant = '', unitPrice = null } = action.payload
            const cartKey = variant && !String(productId).includes('::') ? `${productId}::${variant}` : productId
            const baseProductId = String(cartKey).split('::')[0]
            const qty = Math.max(1, Number(quantity) || 1)
            if (state.cartItems[cartKey]) {
                state.cartItems[cartKey] += qty
            } else {
                state.cartItems[cartKey] = qty
            }
            if (variant || unitPrice !== null) {
                state.cartMeta[cartKey] = {
                    productId: baseProductId,
                    variant: variant || state.cartMeta[cartKey]?.variant || '',
                    unitPrice: unitPrice !== null ? Number(unitPrice) : state.cartMeta[cartKey]?.unitPrice ?? null,
                }
            }
            state.total += qty
            state.savedForLater = state.savedForLater.filter((id) => id !== baseProductId)
            persistCart(state)
        },
        removeFromCart: (state, action) => {
            const { productId } = action.payload
            if (state.cartItems[productId]) {
                state.cartItems[productId]--
                state.total = Math.max(0, state.total - 1)
                if (state.cartItems[productId] <= 0) {
                    delete state.cartItems[productId]
                    delete state.cartMeta[productId]
                }
                persistCart(state)
            }
        },
        deleteItemFromCart: (state, action) => {
            const { productId } = action.payload
            state.total = Math.max(0, state.total - (state.cartItems[productId] || 0))
            delete state.cartItems[productId]
            delete state.cartMeta[productId]
            persistCart(state)
        },
        saveForLater: (state, action) => {
            const { productId } = action.payload
            const baseProductId = String(productId).split('::')[0]
            state.total = Math.max(0, state.total - (state.cartItems[productId] || 0))
            delete state.cartItems[productId]
            delete state.cartMeta[productId]
            if (!state.savedForLater.includes(baseProductId)) {
                state.savedForLater.unshift(baseProductId)
            }
            persistCart(state)
        },
        moveToCart: (state, action) => {
            const { productId } = action.payload
            state.savedForLater = state.savedForLater.filter((id) => id !== productId)
            state.cartItems[productId] = (state.cartItems[productId] || 0) + 1
            state.total += 1
            persistCart(state)
        },
        removeSavedItem: (state, action) => {
            const { productId } = action.payload
            state.savedForLater = state.savedForLater.filter((id) => id !== productId)
            persistCart(state)
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.cartMeta = {}
            state.total = 0
            persistCart(state)
        },
    }
})

export const {
    hydrateCart,
    addToCart,
    removeFromCart,
    clearCart,
    deleteItemFromCart,
    saveForLater,
    moveToCart,
    removeSavedItem,
} = cartSlice.actions

export default cartSlice.reducer
