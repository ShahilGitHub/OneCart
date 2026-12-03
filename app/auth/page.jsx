'use client'
import React, { Suspense, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import { assets } from '@/assets/assets'
import { loginSuccess } from '@/lib/features/auth/authSlice'

const bgDevices = [
    assets.product_img1,
    assets.product_img2,
    assets.product_img3,
    assets.product_img4,
    assets.product_img5,
    assets.product_img6,
    assets.product_img7,
    assets.product_img8,
    assets.product_img9,
    assets.product_img10,
    assets.product_img11,
    assets.product_img12,
]

const AuthContent = () => {
    const router = useRouter()
    const searchParams = useSearchParams()
    const dispatch = useDispatch()

    const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'
    const redirectTo = searchParams.get('redirect') || '/'

    const [mode, setMode] = useState(initialMode) // 'login' | 'signup' | 'forgot'
    const [showPassword, setShowPassword] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        remember: true,
    })

    const isLogin = mode === 'login'
    const isForgot = mode === 'forgot'

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (isForgot) {
            if (!formData.email.trim()) {
                toast.error('Please enter your email address.')
                return
            }
            setIsSubmitting(true)
            try {
                await apiRequest('/forgot-password', {
                    method: 'POST',
                    body: JSON.stringify({ email: formData.email.trim() }),
                })
            } catch {
                // fallback
            } finally {
                setIsSubmitting(false)
                toast.success('If an account exists, a password reset link has been sent.')
                setMode('login')
            }
            return
        }

        if (!formData.email.trim() || !formData.password.trim()) {
            toast.error('Please enter your email or mobile number and password.')
            return
        }
        if (!isLogin && !formData.name.trim()) {
            toast.error('Please enter your full name.')
            return
        }
        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters.')
            return
        }

        setIsSubmitting(true)
        await new Promise((resolve) => setTimeout(resolve, 500))
        setIsSubmitting(false)

        const displayName = isLogin
            ? formData.email.split('@')[0]
            : formData.name.trim()

        dispatch(
            loginSuccess({
                name: displayName,
                email: formData.email.trim(),
            })
        )

        toast.success(isLogin ? 'Signed in to OneCart!' : 'Account created! Welcome to OneCart.')
        router.push(redirectTo)
    }

    const handleSignInCode = () => {
        toast.success('One-time sign-in code sent to your email or phone!')
    }

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#F4F4F6] flex items-center justify-center px-4 py-16">
            {/* Angled Light-Mode Electronics Devices Collage Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none select-none">
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-4 -rotate-12 scale-125 -translate-y-10 opacity-85">
                    {[...bgDevices, ...bgDevices, ...bgDevices].map((img, idx) => (
                        <div
                            key={idx}
                            className="bg-white border border-zinc-200/80 rounded-2xl p-4 h-36 sm:h-44 flex items-center justify-center shadow-xs"
                        >
                            <Image
                                src={img}
                                alt=""
                                className="max-h-24 sm:max-h-32 w-auto object-contain"
                            />
                        </div>
                    ))}
                </div>
                {/* Soft Light Overlay for Readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/45 to-white/80" />
            </div>

            {/* Top-Left Brand Logo */}
            <Link
                href="/"
                className="fixed top-6 left-6 sm:left-10 z-20 bg-white/90 backdrop-blur-xs border border-zinc-200/80 rounded-xl px-4 py-2 shadow-xs"
            >
                <Image src={assets.logo} alt="OneCart" className="h-5 sm:h-6 w-auto object-contain" priority />
            </Link>

            {/* Centered Sign In Card */}
            <div className="relative z-10 w-full max-w-[430px] bg-white/95 backdrop-blur-md border border-zinc-200/90 rounded-2xl shadow-xl p-8 sm:p-11">
                <h1 className="text-3xl font-bold text-zinc-900 tracking-tight mb-6">
                    {isForgot ? 'Reset Password' : isLogin ? 'Sign In' : 'Sign Up'}
                </h1>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    {!isLogin && !isForgot && (
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Full Name"
                            className="w-full bg-[#F7F7F8] border border-zinc-200 focus:border-orange-500 focus:bg-white rounded-lg px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition"
                            required
                        />
                    )}

                    <input
                        type="text"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email or mobile number"
                        className="w-full bg-[#F7F7F8] border border-zinc-200 focus:border-orange-500 focus:bg-white rounded-lg px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition"
                        required
                    />

                    {!isForgot && (
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Password"
                                className="w-full bg-[#F7F7F8] border border-zinc-200 focus:border-orange-500 focus:bg-white rounded-lg px-4 py-3.5 pr-11 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold text-sm py-3.5 rounded-lg transition active:scale-[0.99] cursor-pointer mt-2"
                    >
                        {isSubmitting
                            ? 'Please wait...'
                            : isForgot
                                ? 'Send Reset Link'
                                : isLogin
                                    ? 'Sign In'
                                    : 'Create Account'}
                    </button>
                </form>

                {isLogin && (
                    <>
                        <div className="my-4 text-center text-xs font-medium text-zinc-400">OR</div>

                        <button
                            type="button"
                            onClick={handleSignInCode}
                            className="w-full bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 font-semibold text-sm py-3 rounded-lg transition cursor-pointer"
                        >
                            Use a Sign-In Code
                        </button>

                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => setMode('forgot')}
                                className="text-sm text-zinc-600 hover:text-zinc-900 hover:underline cursor-pointer"
                            >
                                Forgot password?
                            </button>
                        </div>
                    </>
                )}

                <label className="flex items-center gap-2.5 text-sm text-zinc-700 mt-5 cursor-pointer select-none">
                    <input
                        type="checkbox"
                        name="remember"
                        checked={formData.remember}
                        onChange={handleChange}
                        className="size-4 rounded border-zinc-300 accent-orange-500"
                    />
                    Remember me
                </label>

                <p className="text-sm text-zinc-500 mt-5">
                    {isLogin ? 'New to OneCart? ' : 'Already have an account? '}
                    <button
                        type="button"
                        onClick={() => setMode(isLogin ? 'signup' : 'login')}
                        className="font-semibold text-zinc-900 hover:text-orange-500 hover:underline cursor-pointer"
                    >
                        {isLogin ? 'Sign up now.' : 'Sign in.'}
                    </button>
                </p>

                <p className="text-[11px] text-zinc-400 mt-4 leading-relaxed">
                    This page is protected by OneCart Security to ensure your account and orders stay safe.
                </p>
            </div>
        </div>
    )
}

const AuthPage = () => {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#F4F4F6] flex items-center justify-center text-sm text-zinc-500">Loading...</div>}>
            <AuthContent />
        </Suspense>
    )
}

export default AuthPage
