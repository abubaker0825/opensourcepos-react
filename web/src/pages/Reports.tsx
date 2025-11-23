import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
} from 'recharts'

export default function Reports() {
    // Fetch all sales for client-side aggregation (MVP)
    // In a real app with lots of data, use Supabase RPC or Edge Functions
    const { data: sales, isLoading } = useQuery({
        queryKey: ['all_sales'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('sales')
                .select('created_at, total_amount')
                .order('created_at', { ascending: true })

            if (error) throw error
            return data
        },
    })

    if (isLoading) return <div className="p-8">Loading reports...</div>

    // Aggregate data
    const totalRevenue = sales?.reduce((sum, sale) => sum + (sale.total_amount || 0), 0) || 0
    const totalSalesCount = sales?.length || 0
    const averageSaleValue = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0

    // Prepare chart data (Sales by Date)
    const salesByDate = sales?.reduce((acc: any, sale) => {
        const date = new Date(sale.created_at).toLocaleDateString()
        if (!acc[date]) {
            acc[date] = { date, amount: 0, count: 0 }
        }
        acc[date].amount += sale.total_amount
        acc[date].count += 1
        return acc
    }, {})

    const chartData = Object.values(salesByDate || {})

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
                <p className="mt-2 text-sm text-gray-700">
                    Overview of your sales performance and business metrics.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">Total Revenue</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                        ${totalRevenue.toFixed(2)}
                    </dd>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">Total Sales</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                        {totalSalesCount}
                    </dd>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">Avg. Sale Value</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                        ${averageSaleValue.toFixed(2)}
                    </dd>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Revenue Chart */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Revenue Over Time</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="amount" fill="#4f46e5" name="Revenue ($)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Transaction Count Chart */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Transactions Over Time</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="count" stroke="#10b981" name="Sales Count" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    )
}
