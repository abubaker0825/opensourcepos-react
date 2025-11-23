import { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { usePosStore } from '../stores/posStore'
import { MagnifyingGlassIcon, TrashIcon, UserIcon } from '@heroicons/react/24/outline'

export default function Sales() {
    const [searchTerm, setSearchTerm] = useState('')
    const { cart, addToCart, removeFromCart, updateQuantity, cartTotal, clearCart, customerId, setCustomer } = usePosStore()
    const [checkoutLoading, setCheckoutLoading] = useState(false)

    // Fetch Items for Search
    const { data: items } = useQuery({
        queryKey: ['items', searchTerm],
        queryFn: async () => {
            let query = supabase.from('items').select('*').limit(10)
            if (searchTerm) {
                query = query.ilike('name', `%${searchTerm}%`)
            }
            const { data, error } = await query
            if (error) throw error
            return data
        },
    })

    // Fetch Customers for Selection
    const { data: customers } = useQuery({
        queryKey: ['customers_list'],
        queryFn: async () => {
            const { data, error } = await supabase.from('customers').select('id, first_name, last_name')
            if (error) throw error
            return data
        },
    })

    const checkoutMutation = useMutation({
        mutationFn: async () => {
            setCheckoutLoading(true)

            // 1. Create Sale Record
            const { data: sale, error: saleError } = await supabase
                .from('sales')
                .insert([
                    {
                        customer_id: customerId,
                        total_amount: cartTotal(),
                        // employee_id: session.user.id // In real app, get from auth context
                    },
                ])
                .select()
                .single()

            if (saleError) throw saleError

            // 2. Create Sale Items
            const saleItems = cart.map((item, index) => ({
                sale_id: sale.id,
                item_id: item.id,
                line: index + 1,
                quantity_purchased: item.quantity,
                item_cost_price: 0, // Should fetch from item
                item_unit_price: item.price,
                item_location: 1, // Default location
            }))

            const { error: itemsError } = await supabase.from('sale_items').insert(saleItems)
            if (itemsError) throw itemsError

            return sale
        },
        onSuccess: () => {
            alert('Sale completed successfully!')
            clearCart()
            setCheckoutLoading(false)
        },
        onError: (error) => {
            alert('Error processing sale: ' + error.message)
            setCheckoutLoading(false)
        },
    })

    return (
        <div className="h-[calc(100vh-100px)] flex gap-6">
            {/* Left Side: Item Search & Grid */}
            <div className="flex-1 flex flex-col gap-4">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <input
                        type="text"
                        className="block w-full rounded-md border-0 py-3 pl-10 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        placeholder="Search items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto p-1">
                    {items?.map((item: any) => (
                        <button
                            key={item.id}
                            onClick={() => addToCart(item)}
                            className="flex flex-col items-start p-4 bg-white border rounded-lg shadow-sm hover:shadow-md hover:border-indigo-300 transition-all text-left"
                        >
                            <div className="font-medium text-gray-900 truncate w-full">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.category}</div>
                            <div className="mt-2 font-semibold text-indigo-600">${item.unit_price}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Right Side: Cart & Checkout */}
            <div className="w-96 bg-white border rounded-lg shadow-sm flex flex-col">
                {/* Customer Selection */}
                <div className="p-4 border-b">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                    <div className="relative">
                        <select
                            className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            value={customerId || ''}
                            onChange={(e) => setCustomer(e.target.value ? Number(e.target.value) : null)}
                        >
                            <option value="">Walk-in Customer</option>
                            {customers?.map((c: any) => (
                                <option key={c.id} value={c.id}>
                                    {c.first_name} {c.last_name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.length === 0 ? (
                        <div className="text-center text-gray-500 mt-10">Cart is empty</div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.id} className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="font-medium text-gray-900">{item.name}</div>
                                    <div className="text-sm text-gray-500">${item.price} x {item.quantity}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center border rounded">
                                        <button
                                            className="px-2 py-1 hover:bg-gray-100"
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                        >-</button>
                                        <span className="px-2 text-sm">{item.quantity}</span>
                                        <button
                                            className="px-2 py-1 hover:bg-gray-100"
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        >+</button>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Totals & Checkout */}
                <div className="p-4 border-t bg-gray-50">
                    <div className="flex justify-between text-lg font-bold text-gray-900 mb-4">
                        <span>Total</span>
                        <span>${cartTotal().toFixed(2)}</span>
                    </div>
                    <button
                        onClick={() => checkoutMutation.mutate()}
                        disabled={cart.length === 0 || checkoutLoading}
                        className="w-full rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                    >
                        {checkoutLoading ? 'Processing...' : 'Checkout'}
                    </button>
                </div>
            </div>
        </div>
    )
}
