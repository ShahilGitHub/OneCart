'use client'
import React, { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { CheckCircle2, FileImage, FileVideo, LifeBuoy, Send } from 'lucide-react'
import { apiRequest } from '@/lib/api'

const ISSUE_TYPES = [
    'PAYMENT_ISSUE',
    'CHECKOUT_ERROR',
    'ORDER_DELIVERY_ISSUE',
    'MISSING_PRODUCT_IMAGE',
    'OTHER',
]

const DEMO_ISSUES = [
    {
        support_reference_id: 'PRF-2025-88412',
        order_id: 'ord-demo-1001',
        issue_type: 'PAYMENT_ISSUE',
        description: 'Payment confirmation screen took long to load after Razorpay test checkout.',
        proofloop_tracking_number: 'PL-TRK-901245',
        proofloop_status: 'REPORTED',
        created_at: new Date(Date.now() - 3600000).toISOString(),
    },
]

function SupportContent() {
    const searchParams = useSearchParams()
    const initialOrderId = searchParams.get('orderId') || ''

    const [issues, setIssues] = useState(DEMO_ISSUES)
    const [orderId, setOrderId] = useState(initialOrderId)
    const [issueType, setIssueType] = useState('PAYMENT_ISSUE')
    const [description, setDescription] = useState('')
    const [screenshotName, setScreenshotName] = useState('')
    const [videoName, setVideoName] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [latestRef, setLatestRef] = useState(null)

    useEffect(() => {
        apiRequest('/support/issues')
            .then((data) => {
                if (Array.isArray(data.issues)) setIssues(data.issues)
            })
            .catch(() => {})
    }, [])

    const handleReportIssue = async (e) => {
        e.preventDefault()
        if (!description.trim()) {
            toast.error('Please describe the issue.')
            return
        }

        const screenshotUrl = screenshotName ? `https://s3.amazonaws.com/onecart-media-assets/screenshots/${encodeURIComponent(screenshotName)}` : ''
        const videoUrl = videoName ? `https://s3.amazonaws.com/onecart-media-assets/videos/${encodeURIComponent(videoName)}` : ''

        setSubmitting(true)
        try {
            const data = await apiRequest('/support/report-issue', {
                method: 'POST',
                body: JSON.stringify({
                    orderId: orderId.trim() || null,
                    issueType,
                    description: description.trim(),
                    screenshotUrl,
                    videoUrl,
                }),
            })
            setIssues((prev) => [data.issue, ...prev])
            setLatestRef({
                supportReferenceId: data.supportReferenceId,
                trackingNumber: data.trackingNumber,
            })
            toast.success(`Reported to PROOFLOOP! Ref: ${data.supportReferenceId}`)
        } catch {
            const refId = `PRF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`
            const trk = `PL-TRK-${Math.floor(100000 + Math.random() * 900000)}`
            const localIssue = {
                support_reference_id: refId,
                order_id: orderId.trim() || null,
                issue_type: issueType,
                description: description.trim(),
                screenshot_url: screenshotUrl,
                video_url: videoUrl,
                proofloop_tracking_number: trk,
                proofloop_status: 'REPORTED',
                created_at: new Date().toISOString(),
            }
            setIssues((prev) => [localIssue, ...prev])
            setLatestRef({ supportReferenceId: refId, trackingNumber: trk })
            toast.success(`Issue reported (demo mode)! Ref: ${refId}`)
        } finally {
            setSubmitting(false)
            setDescription('')
            setScreenshotName('')
            setVideoName('')
        }
    }

    return (
        <div className="min-h-[75vh] bg-[#FAFAFA] py-12 px-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Report Issue Form */}
                <div className="lg:col-span-2 bg-white border border-zinc-200/80 rounded-3xl p-7 shadow-2xs h-fit">
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="p-2 rounded-xl bg-orange-50 text-orange-500">
                            <LifeBuoy size={20} />
                        </div>
                        <h1 className="text-xl font-semibold text-zinc-900">Report an Issue</h1>
                    </div>
                    <p className="text-xs text-zinc-500 mb-6">
                        Submit order or payment issues directly to <strong>PROOFLOOP</strong> with screenshots or video recordings.
                    </p>

                    {latestRef && (
                        <div className="mb-5 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-800 space-y-1">
                            <p className="font-semibold flex items-center gap-1.5">
                                <CheckCircle2 size={14} /> Issue Forwarded to PROOFLOOP
                            </p>
                            <p>Support Reference ID: <strong className="font-mono">{latestRef.supportReferenceId}</strong></p>
                            <p>Tracking Number: <strong className="font-mono">{latestRef.trackingNumber}</strong></p>
                        </div>
                    )}

                    <form onSubmit={handleReportIssue} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Order ID (Optional)</label>
                            <input
                                type="text"
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                                placeholder="e.g., ord-demo-1001"
                                className="w-full bg-[#F7F7F8] border border-zinc-200 focus:border-orange-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Issue Type</label>
                            <select
                                value={issueType}
                                onChange={(e) => setIssueType(e.target.value)}
                                className="w-full bg-[#F7F7F8] border border-zinc-200 focus:border-orange-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
                            >
                                {ISSUE_TYPES.map((t) => (
                                    <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Description</label>
                            <textarea
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe the issue you experienced..."
                                className="w-full bg-[#F7F7F8] border border-zinc-200 focus:border-orange-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm outline-none transition resize-none"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-zinc-300 hover:border-orange-400 rounded-xl p-3 cursor-pointer text-xs text-zinc-600 transition">
                                <FileImage size={18} className="text-orange-500" />
                                <span className="truncate max-w-full">{screenshotName || 'Upload Screenshot'}</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => setScreenshotName(e.target.files?.[0]?.name || '')}
                                />
                            </label>

                            <label className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-zinc-300 hover:border-orange-400 rounded-xl p-3 cursor-pointer text-xs text-zinc-600 transition">
                                <FileVideo size={18} className="text-orange-500" />
                                <span className="truncate max-w-full">{videoName || 'Upload Video'}</span>
                                <input
                                    type="file"
                                    accept="video/*"
                                    hidden
                                    onChange={(e) => setVideoName(e.target.files?.[0]?.name || '')}
                                />
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                            <Send size={15} />
                            <span>{submitting ? 'Reporting to PROOFLOOP...' : 'Report Issue'}</span>
                        </button>
                    </form>
                </div>

                {/* Support Reference Numbers */}
                <div className="lg:col-span-3 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-zinc-900">Support Reference Numbers ({issues.length})</h2>
                        <span className="text-xs font-medium text-zinc-500">Integrated with PROOFLOOP</span>
                    </div>

                    {issues.map((item) => (
                        <div key={item.support_reference_id} className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono font-semibold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                                        {item.support_reference_id}
                                    </span>
                                    <span className="text-xs font-mono text-zinc-500">
                                        Tracking: {item.proofloop_tracking_number}
                                    </span>
                                </div>
                                <span className="text-[11px] font-semibold bg-zinc-100 text-zinc-700 px-2.5 py-1 rounded-full">
                                    {item.proofloop_status}
                                </span>
                            </div>

                            <p className="text-xs font-semibold text-zinc-500 mt-3">{item.issue_type?.replace(/_/g, ' ')}</p>
                            <p className="text-sm text-zinc-700 mt-1">{item.description}</p>

                            {(item.screenshot_url || item.video_url) && (
                                <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
                                    {item.screenshot_url && <span className="bg-zinc-100 px-2.5 py-1 rounded-lg">Screenshot attached</span>}
                                    {item.video_url && <span className="bg-zinc-100 px-2.5 py-1 rounded-lg">Video attached</span>}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default function SupportPage() {
    return (
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-zinc-500">Loading...</div>}>
            <SupportContent />
        </Suspense>
    )
}

