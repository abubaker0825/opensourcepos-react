import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import DataGrid from '../components/DataGrid'
import { Dialog } from '@headlessui/react'
import { PlusIcon } from '@heroicons/react/24/outline'

interface Customer {
    id: number
    first_name: string
    last_name: string
    email: string
    phone_number: string
    account_number: string
}

export default function Customers() {
    const queryClient = useQueryClient()
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [newCustomer, setNewCustomer] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        account_number: '',
    })

    const { data: customers, isLoading } = useQuery({
        queryKey: ['customers'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .order('id', { ascending: false })

            if (error) throw error
            return data as Customer[]
        },
    })

    const createCustomerMutation = useMutation({
        mutationFn: async (customerData: any) => {
            const { data, error } = await supabase.from('customers').insert([customerData]).select()
            if (error) throw error
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] })
            setIsModalOpen(false)
            setNewCustomer({ first_name: '', last_name: '', email: '', phone_number: '', account_number: '' })
        },
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        createCustomerMutation.mutate(newCustomer)
    }

    return (
        <div>
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-base font-semibold leading-6 text-gray-900">Customers</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        A list of all the customers in your database including their name, email, and phone number.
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
                            Add Customer
                        </div>
                    </button>
                </div>
            </div>

            <div className="mt-8 flow-root">
                <DataGrid
                    data={customers || []}
                    loading={isLoading}
                    columns={[
                        {
                            header: 'Name',
                            cell: (item) => `${item.first_name} ${item.last_name}`
                        },
                        { header: 'Email', accessorKey: 'email' },
                        { header: 'Phone', accessorKey: 'phone_number' },
                        { header: 'Account #', accessorKey: 'account_number' },
                    ]}
                />
            </div>

            {/* Add Customer Modal */}
            <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} className="relative z-50">
                <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="mx-auto max-w-sm rounded bg-white p-6 w-full">
                        <Dialog.Title className="text-lg font-medium mb-4">Add New Customer</Dialog.Title>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">First Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newCustomer.first_name}
                                        onChange={(e) => setNewCustomer({ ...newCustomer, first_name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Last Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newCustomer.last_name}
                                        onChange={(e) => setNewCustomer({ ...newCustomer, last_name: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                <input
                                    type="email"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={newCustomer.email}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                                <input
                                    type="tel"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={newCustomer.phone_number}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, phone_number: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Account Number</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={newCustomer.account_number}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, account_number: e.target.value })}
                                />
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
                                    disabled={createCustomerMutation.isPending}
                                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                                >
                                    {createCustomerMutation.isPending ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </Dialog.Panel>
                </div>
            </Dialog>
        </div>
    )
}
