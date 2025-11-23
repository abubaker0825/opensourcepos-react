export default function Dashboard() {
    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
                {/* Stats cards will go here */}
                <div className="group relative border rounded-lg p-6 bg-white shadow-sm">
                    <h3 className="text-sm font-medium text-gray-500">Total Sales Today</h3>
                    <p className="mt-2 text-3xl font-semibold text-gray-900">$0.00</p>
                </div>
                <div className="group relative border rounded-lg p-6 bg-white shadow-sm">
                    <h3 className="text-sm font-medium text-gray-500">Transactions</h3>
                    <p className="mt-2 text-3xl font-semibold text-gray-900">0</p>
                </div>
            </div>
        </div>
    )
}
