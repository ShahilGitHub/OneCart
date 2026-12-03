import { createSlice } from '@reduxjs/toolkit'

const WISHLIST_KEY = 'onecart_wishlist'

const wishlistSlice = createSlice({
    name: 'wishlist',
    initialState: {
        items: [],
        hydrated: false,
    },
    reducers: {
        hydrateWishlist: (state) => {
            if (typeof window !== 'undefined') {
                try {
                    const saved = localStorage.getItem(WISHLIST_KEY)
                    if (saved) {
                        state.items = JSON.parse(saved)
                    }
                } catch {
                    // ignore invalid storage
                }
            }
            state.hydrated = true
        },
        toggleWishlist: (state, action) => {
            const id = action.payload
            if (state.items.includes(id)) {
                state.items = state.items.filter((item) => item !== id)
            } else {
                state.items.push(id)
            }
            if (typeof window !== 'undefined') {
                localStorage.setItem(WISHLIST_KEY, JSON.stringify(state.items))
            }
        },
    },
})

export const { hydrateWishlist, toggleWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
