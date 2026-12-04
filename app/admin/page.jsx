'use client'
import Loading from "@/components/ui/Loading"
import OrdersAreaChart from "@/components/orders/OrdersAreaChart"
import { apiRequest } from "@/lib/api"
import { CURRENCY } from "@/lib/utils"
import toast from "react-hot-toast"
import {
    Activity,
    CircleDollarSignIcon,
    CreditCard,
    LifeBuoy,
    RefreshCw,
    ShieldAlert,
    ShoppingBasketIcon,
    StoreIcon,
    TagsIcon,
    Terminal,
} from "lucide-react"
import { useEffect, useState } from "react"

const FAILURE_ACTIONS = [
    { label: 'DB Connection Failure', endpoint: '/simulate/database-failure' },
    { label: 'Payment Timeout', endpoint: '/simulate/payment-timeout' },
    { label: 'Payment Verify Fail', endpoint: '/simulate/payment-verification-failure' },
    { label: 'Checkout Failure', endpoint: '/simulate/checkout-failure' },
    { label: 'High CPU Usage', endpoint: '/simulate/high-cpu' },
    { label: 'High Latency', endpoint: '/simulate/high-latency' },
    { label: 'Missing Product Image', endpoint: '/simulate/missing-image' },
    { label: 'API Exception', endpoint: '/simulate/api-exception' },
]

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true)
    const [dashboardData, setDashboardData] = useState({
        products: 0,
        revenue: 0,
        orders: 0,
        stores: 0,
        allOrders: [],
    })
    const [health, setHealth] = useState(null)
    const [metrics, setMetrics] = useState({
        CheckoutFailureCount: 0,
        PaymentFailureCount: 0,
        ApiErrorCount: 0,
        ResponseTime: 42,
    })
    const [supportIssues, setSupportIssues] = useState([])
    const [payments, setPayments] = useState([])
    const [logs, setLogs] = useState([])

    const fetchMonitoringData = async () => {
        try {
            const [healthRes, metricsRes, issuesRes, paymentsRes, logsRes, ordersRes, productsRes] = await Promise.all([
                apiRequest('/health').catch(() => ({ status: 'DEGRADED', cpuPercent: 0, latencyMs: 0 })),
                apiRequest('/monitoring/metrics').catch(() => ({})),
                apiRequest('/support/issues').catch(() => ({ issues: [] })),
                apiRequest('/payments').catch(() => ({ payments: [] })),
                apiRequest('/monitoring/logs').catch(() => ({ logs: [] })),
                apiRequest('/orders').catch(() => ({ orders: [] })),
                apiRequest('/products').catch(() => ({ products: [] })),
            ])
            setHealth(healthRes)
            if (metricsRes.metrics) setMetrics(metricsRes.metrics)
            setSupportIssues(issuesRes.issues || [])
            setPayments(paymentsRes.payments || [])
            setLogs(logsRes.logs || [])
            const allOrders = ordersRes.orders || []
            const revenue = allOrders.reduce((sum, o) => sum + Number(o.total_amount ?? o.total ?? 0), 0)
            setDashboardData({
                products: (productsRes.products || []).length,
                revenue,
                orders: allOrders.length,
                stores: 1,
                allOrders,
            })
        } catch {
            setHealth({ status: 'OFFLINE', cpuPercent: 0, latencyMs: 0 })
        }
    }

    useEffect(() => {
        fetchMonitoringData().finally(() => setLoading(false))
    }, [])

    const handleSimulate = async (endpoint, label) => {
        try {
            await apiRequest(endpoint, { method: 'POST' })
            toast.error(`Failure Mode Enabled: ${label}`)
            await fetchMonitoringData()
        } catch {
            toast.error('Start backend server (port 5000) to simulate live failures.')
        }
    }

    const handleResetFaults = async () => {
        try {
            await apiRequest('/simulate/reset', { method: 'POST' })
            toast.success('All simulated failure modes cleared')
            await fetchMonitoringData()
        } catch {
            toast.error('Backend offline')
        }
    }

    if (loading) return <Loading />

    const dashboardCardsData = [
        { title: 'Total Products', value: dashboardData.products, icon: ShoppingBasketIcon },
        { title: 'Total Revenue', value: CURRENCY + dashboardData.revenue, icon: CircleDollarSignIcon },
        { title: 'Total Orders', value: dashboardData.orders, icon: TagsIcon },
        { title: 'Total Stores', value: dashboardData.stores, icon: StoreIcon },
        { title: 'Payments Logged', value: payments.length, icon: CreditCard },
        { title: 'PROOFLOOP Issues', value: supportIssues.length, icon: LifeBuoy },
    ]

    return (
        <div className="text-slate-600 space-y-8 pb-16">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl">Admin &amp; <span className="text-slate-900 font-semibold">CloudWatch Monitoring</span></h1>
                <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${
                        health?.status === 'HEALTHY'
                            ? 'bg-emerald-50 text-emerald-700'
                            : health?.status === 'DEGRADED'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700'
                    }`}>
                        <Activity size={14} />
                        System: {health?.status || 'UNKNOWN'}
                    </span>
                    <button
                        type="button"
                        onClick={fetchMonitoringData}
                        className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                        title="Refresh Telemetry"
                    >
                        <RefreshCw size={15} />
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {dashboardCardsData.map((card, index) => (
                    <div key={index} className="flex items-center justify-between border border-slate-200 bg-white p-4 rounded-xl">
                        <div className="flex flex-col gap-1 text-xs">
                            <p className="text-slate-400">{card.title}</p>
                            <b className="text-xl font-semibold text-slate-800">{card.value}</b>
                        </div>
                        <card.icon size={32} className="p-1.5 text-orange-500 bg-orange-50 rounded-lg shrink-0" />
                    </div>
                ))}
            </div>

            {/* CloudWatch Metrics & Failure Simulation */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                            <ShieldAlert size={18} className="text-red-500" /> Configurable Failure Modes
                        </h2>
                        <button
                            type="button"
                            onClick={handleResetFaults}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
                        >
                            Reset All
                        </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {FAILURE_ACTIONS.map((f) => (
                            <button
                                key={f.endpoint}
                                type="button"
                                onClick={() => handleSimulate(f.endpoint, f.label)}
                                className="text-xs font-medium bg-red-50 hover:bg-red-100 text-red-700 border border-red-200/80 py-2 px-2.5 rounded-xl transition cursor-pointer"
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold">CloudWatch Custom Metrics</h2>
                        <span className="text-xs text-slate-400">CPU: {health?.cpuPercent ?? 21.8}%</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                        <div className="bg-white/10 rounded-xl p-3">
                            <p className="text-[11px] text-slate-300">Checkout Failures</p>
                            <p className="text-xl font-bold mt-1">{metrics.CheckoutFailureCount}</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3">
                            <p className="text-[11px] text-slate-300">Payment Failures</p>
                            <p className="text-xl font-bold mt-1">{metrics.PaymentFailureCount}</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3">
                            <p className="text-[11px] text-slate-300">API Errors</p>
                            <p className="text-xl font-bold mt-1">{metrics.ApiErrorCount}</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3">
                            <p className="text-[11px] text-slate-300">Response Time</p>
                            <p className="text-xl font-bold mt-1">{metrics.ResponseTime}ms</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Area Chart */}
            <OrdersAreaChart allOrders={dashboardData.allOrders} />

            {/* Structured CloudWatch JSON Logs */}
            <div className="bg-slate-950 text-slate-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold flex items-center gap-2">
                        <Terminal size={15} className="text-orange-400" /> Structured CloudWatch JSON Logs
                    </h2>
                    <span className="text-[11px] text-slate-400">/onecart/backend/api</span>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1.5 font-mono text-[11px]">
                    {logs.length > 0 ? logs.slice(0, 12).map((log, i) => (
                        <div key={i} className="bg-slate-900/90 px-3 py-1.5 rounded border border-slate-800 truncate">
                            {JSON.stringify(log)}
                        </div>
                    )) : (
                        <p className="text-slate-500">Start the Express backend on port 5000 to stream live CloudWatch JSON logs.</p>
                    )}
                </div>
            </div>
        </div>
    )
}
