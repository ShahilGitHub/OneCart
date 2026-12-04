import { createSlice } from '@reduxjs/toolkit'

const STORAGE_KEY = 'onecart_saved_addresses'

const persistAddresses = (list) => {
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
        } catch {
            // ignore storage quota errors
        }
    }
}

const addressSlice = createSlice({
    name: 'address',
    initialState: {
        list: [],
        hydrated: false,
    },
    reducers: {
        hydrateAddresses: (state) => {
            if (typeof window !== 'undefined') {
                try {
                    const raw = localStorage.getItem(STORAGE_KEY)
                    if (raw) {
                        const parsed = JSON.parse(raw)
                        if (Array.isArray(parsed)) {
                            state.list = parsed
                        }
                    }
                } catch {
                    // ignore invalid JSON
                }
            }
            state.hydrated = true
        },
        addAddress: (state, action) => {
            const addr = {
                id: action.payload.id || `addr_${Date.now()}`,
                label: action.payload.label || 'Home',
                ...action.payload,
                isDefault: state.list.length === 0 ? true : Boolean(action.payload.isDefault),
            }
            if (addr.isDefault) {
                state.list = state.list.map((item) => ({ ...item, isDefault: false }))
            }
            state.list.unshift(addr)
            persistAddresses(state.list)
        },
        removeAddress: (state, action) => {
            state.list = state.list.filter((item, idx) => (item.id || idx) !== action.payload)
            if (state.list.length > 0 && !state.list.some((item) => item.isDefault)) {
                state.list[0].isDefault = true
            }
            persistAddresses(state.list)
        },
        setDefaultAddress: (state, action) => {
            state.list = state.list.map((item, idx) => ({
                ...item,
                isDefault: (item.id || idx) === action.payload,
            }))
            persistAddresses(state.list)
        },
    },
})

export const { hydrateAddresses, addAddress, removeAddress, setDefaultAddress } = addressSlice.actions

export default addressSlice.reducer