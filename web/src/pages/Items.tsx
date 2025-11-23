import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import DataGrid from '../components/DataGrid'
import { Dialog } from '@headlessui/react'
import { PlusIcon } from '@heroicons/react/24/outline'

interface Item {
    id: number
    name: string
    category: string
    cost_price: number
    unit_price: number
    quantity: number // This might need a join in real app, but for now assuming simple field or we fetch it
}

export default function Items() {
    const queryClient = useQueryClient()
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [newItem, setNewItem] = useState({
        name: '',
        category: '',
        cost_price: '',
        unit_price: '',
    })

    const { data: items, isLoading } = useQuery({
        queryKey: ['items'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('items')
                .select('*')
                .order('id', { ascending: false })

            if (error) throw error
            return data as Item[]
        },
    })

    const createItemMutation = useMutation({
        mutationFn: async (itemData: any) => {
            const { data, error } = await supabase.from('items').insert([itemData]).select()
            if (error) throw error
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['items'] })
            setIsModalOpen(false)
            setNewItem({ name: '', category: '', cost_price: '', unit_price: '' })
        },
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        createItemMutation.mutate({
            ...newItem,
            cost_price: parseFloat(newItem.cost_price),
            unit_price: parseFloat(newItem.unit_price),
        })
    }

    return (
        <div>
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-base font-semibold leading-6 text-gray-900">Items</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        A list of all the items in your inventory including their name, category, and price.
                    </p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                        <div className="flex items-center gap-2">
                            <PlusIcon className="h-4 w-4" />
                            Add Item
                        </div>
                    </button>
                </div>
            </div>

            <div className="mt-8 flow-root">
                <DataGrid
                    data={items || []}
                    loading={isLoading}
                    columns={[
                        { header: 'Name', accessorKey: 'name' },
                        { header: 'Category', accessorKey: 'category' },
                        {
                            header: 'Cost Price',
                            cell: (item) => `$${item.cost_price}`
                        },
                        {
                            header: 'Unit Price',
                            cell: (item) => `$${item.unit_price}`
                        },
                    ]}
                />
            </div>

            {/* Add Item Modal */}
            <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} className="relative z-50">
                <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="mx-auto max-w-sm rounded bg-white p-6 w-full">
                        <Dialog.Title className="text-lg font-medium mb-4">Add New Item</Dialog.Title>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Name</label>
                                <input
                                    type="text"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={newItem.name}
                                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Category</label>
                                <input
                                    type="text"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={newItem.category}
                                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Cost Price</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newItem.cost_price}
                                        onChange={(e) => setNewItem({ ...newItem, cost_price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Unit Price</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newItem.unit_price}
                                        onChange={(e) => setNewItem({ ...newItem, unit_price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createItemMutation.isPending}
                                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                                >
                                    {createItemMutation.isPending ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </Dialog.Panel>
                </div>
            </Dialog>
        </div>
    )
}
