import { ReactNode } from 'react'

interface Column<T> {
    header: string
    accessorKey?: keyof T
    cell?: (item: T) => ReactNode
}

interface DataGridProps<T> {
    data: T[]
    columns: Column<T>[]
    loading?: boolean
    onRowClick?: (item: T) => void
}

export default function DataGrid<T>({ data, columns, loading, onRowClick }: DataGridProps<T>) {
    if (loading) {
        return <div className="p-4 text-center text-gray-500">Loading data...</div>
    }

    if (!data || data.length === 0) {
        return <div className="p-4 text-center text-gray-500">No records found.</div>
    }

    return (
        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                    <tr>
                        {columns.map((col, idx) => (
                            <th
                                key={idx}
                                scope="col"
                                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                    {data.map((item, rowIdx) => (
                        <tr
                            key={rowIdx}
                            onClick={() => onRowClick && onRowClick(item)}
                            className={onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''}
                        >
                            {columns.map((col, colIdx) => (
                                <td
                                    key={colIdx}
                                    className="whitespace-nowrap py-4 pl-4 pr-3 text-sm text-gray-900 sm:pl-6"
                                >
                                    {col.cell
                                        ? col.cell(item)
                                        : col.accessorKey
                                            ? (item[col.accessorKey] as ReactNode)
                                            : null}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
