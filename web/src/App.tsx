import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Items from './pages/Items'
import Customers from './pages/Customers'
import Sales from './pages/Sales'
import Reports from './pages/Reports'

function App() {
    const [session, setSession] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
            setLoading(false)
        })

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        })

        return () => subscription.unsubscribe()
    }, [])

    if (loading) {
        return <div className="flex min-h-screen items-center justify-center">Loading...</div>
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />

                <Route element={session ? <Layout /> : <Navigate to="/login" />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/items" element={<Items />} />
                    <Route path="/customers" element={<Customers />} />
                    <Route path="/sales" element={<Sales />} />
                    <Route path="/reports" element={<Reports />} />
                    {/* Add other protected routes here */}
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App
