import { create } from 'zustand'

export interface CartItem {
    id: number
    name: string
    price: number
    quantity: number
}

interface PosState {
    cart: CartItem[]
    customerId: number | null
    addToCart: (item: any) => void
    removeFromCart: (itemId: number) => void
    updateQuantity: (itemId: number, quantity: number) => void
    setCustomer: (customerId: number | null) => void
    clearCart: () => void
    cartTotal: () => number
}

export const usePosStore = create<PosState>((set, get) => ({
    cart: [],
    customerId: null,

    addToCart: (item) => {
        const currentCart = get().cart
        const existingItem = currentCart.find((i) => i.id === item.id)

        if (existingItem) {
            set({
                cart: currentCart.map((i) =>
                    i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                ),
            })
        } else {
            set({
                cart: [...currentCart, { id: item.id, name: item.name, price: item.unit_price, quantity: 1 }],
            })
        }
    },

    removeFromCart: (itemId) => {
        set({ cart: get().cart.filter((i) => i.id !== itemId) })
    },

    updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
            get().removeFromCart(itemId)
            return
        }
        set({
            cart: get().cart.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
        })
    },

    setCustomer: (customerId) => set({ customerId }),

    clearCart: () => set({ cart: [], customerId: null }),

    cartTotal: () => {
        return get().cart.reduce((total, item) => total + item.price * item.quantity, 0)
    },
}))
