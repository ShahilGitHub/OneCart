import { createSlice } from '@reduxjs/toolkit'
import { productDummyData } from '@/assets/assets'

const RECENT_KEY = 'onecart_recently_viewed'

const productSlice = createSlice({
    name: 'product',
    initialState: {
        list: productDummyData,
        recentlyViewed: [],
        recentHydrated: false,
    },
    reducers: {
        setProduct: (state, action) => {
            state.list = action.payload
        },
        clearProduct: (state) => {
            state.list = []
        },
        hydrateRecentlyViewed: (state) => {
            if (typeof window !== 'undefined') {
                try {
                    const raw = localStorage.getItem(RECENT_KEY)
                    if (raw) {
                        const parsed = JSON.parse(raw)
                        if (Array.isArray(parsed)) {
                            state.recentlyViewed = parsed
                        }
                    }
                } catch {
                    // ignore invalid JSON
                }
            }
            state.recentHydrated = true
        },
        recordProductView: (state, action) => {
            const productId = action.payload
            if (!productId) return
            state.recentlyViewed = [productId, ...state.recentlyViewed.filter((id) => id !== productId)].slice(0, 8)
            if (typeof window !== 'undefined') {
                try {
                    localStorage.setItem(RECENT_KEY, JSON.stringify(state.recentlyViewed))
                } catch {
                    // ignore storage errors
                }
            }
        },
    }
})

export const { setProduct, clearProduct, hydrateRecentlyViewed, recordProductView } = productSlice.actions

export default productSlice.reducer