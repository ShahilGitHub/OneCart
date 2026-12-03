import { createSlice } from '@reduxjs/toolkit'

const AUTH_STORAGE_KEY = 'onecart_user'

const initialState = {
    user: null,
    isAuthenticated: false,
    hydrated: false,
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        hydrateAuth: (state) => {
            if (typeof window !== 'undefined') {
                try {
                    const saved = localStorage.getItem(AUTH_STORAGE_KEY)
                    if (saved) {
                        state.user = JSON.parse(saved)
                        state.isAuthenticated = true
                    }
                } catch {
                    // ignore invalid storage
                }
            }
            state.hydrated = true
        },
        loginSuccess: (state, action) => {
            state.user = action.payload
            state.isAuthenticated = true
            state.hydrated = true
            if (typeof window !== 'undefined') {
                localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(action.payload))
            }
        },
        logout: (state) => {
            state.user = null
            state.isAuthenticated = false
            if (typeof window !== 'undefined') {
                localStorage.removeItem(AUTH_STORAGE_KEY)
            }
        },
    },
})

export const { hydrateAuth, loginSuccess, logout } = authSlice.actions
export default authSlice.reducer
