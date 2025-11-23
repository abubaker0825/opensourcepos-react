import { createClient } from '@supabase/supabase-js'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

// Configuration
const MYSQL_CONFIG = {
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'opensourcepos',
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY // Use Service Role Key to bypass RLS

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error('Error: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in .env')
    process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function migrate() {
    console.log('Starting migration...')
    let connection

    try {
        connection = await mysql.createConnection(MYSQL_CONFIG)
        console.log('Connected to MySQL')

        // 1. Migrate Customers
        console.log('Migrating Customers...')
        const [customers] = await connection.execute(`
      SELECT c.person_id, c.account_number, c.taxable, c.deleted,
             p.first_name, p.last_name, p.phone_number, p.email, 
             p.address_1, p.address_2, p.city, p.state, p.zip, p.country, p.comments
      FROM ospos_customers c
      JOIN ospos_people p ON c.person_id = p.person_id
    `)

        if (Array.isArray(customers) && customers.length > 0) {
            const { error } = await supabase.from('customers').upsert(
                customers.map((c: any) => ({
                    // id: c.person_id, // Optional: Keep IDs if you want, but might conflict with auto-increment
                    first_name: c.first_name,
                    last_name: c.last_name,
                    email: c.email,
                    phone_number: c.phone_number,
                    account_number: c.account_number,
                    address_1: c.address_1,
                    address_2: c.address_2,
                    city: c.city,
                    state: c.state,
                    zip: c.zip,
                    country: c.country,
                    comments: c.comments,
                    deleted: c.deleted === 1
                }))
            )
            if (error) console.error('Error migrating customers:', error)
            else console.log(`Migrated ${customers.length} customers`)
        }

        // 2. Migrate Suppliers
        console.log('Migrating Suppliers...')
        const [suppliers] = await connection.execute(`
      SELECT s.person_id, s.company_name, s.account_number, s.deleted,
             p.first_name, p.last_name, p.phone_number, p.email, 
             p.address_1, p.address_2, p.city, p.state, p.zip, p.country, p.comments
      FROM ospos_suppliers s
      JOIN ospos_people p ON s.person_id = p.person_id
    `)

        if (Array.isArray(suppliers) && suppliers.length > 0) {
            const { error } = await supabase.from('suppliers').upsert(
                suppliers.map((s: any) => ({
                    company_name: s.company_name,
                    account_number: s.account_number,
                    first_name: s.first_name,
                    last_name: s.last_name,
                    email: s.email,
                    phone_number: s.phone_number,
                    address_1: s.address_1,
                    address_2: s.address_2,
                    city: s.city,
                    state: s.state,
                    zip: s.zip,
                    country: s.country,
                    comments: s.comments,
                    deleted: s.deleted === 1
                }))
            )
            if (error) console.error('Error migrating suppliers:', error)
            else console.log(`Migrated ${suppliers.length} suppliers`)
        }

        // 3. Migrate Items
        console.log('Migrating Items...')
        const [items] = await connection.execute(`
      SELECT * FROM ospos_items
    `)

        if (Array.isArray(items) && items.length > 0) {
            // Note: Supplier mapping might be tricky if we didn't preserve IDs. 
            // For MVP, we'll skip supplier linkage or assume names match.
            const { error } = await supabase.from('items').upsert(
                items.map((i: any) => ({
                    name: i.name,
                    category: i.category,
                    item_number: i.item_number,
                    description: i.description,
                    cost_price: i.cost_price,
                    unit_price: i.unit_price,
                    reorder_level: i.reorder_level,
                    receiving_quantity: i.receiving_quantity,
                    deleted: i.deleted === 1
                    // quantity: handled in item_quantities usually, but we might want to sum it up here for simple schema
                }))
            )
            if (error) console.error('Error migrating items:', error)
            else console.log(`Migrated ${items.length} items`)
        }

        console.log('Migration complete!')

    } catch (err) {
        console.error('Migration failed:', err)
    } finally {
        if (connection) await connection.end()
    }
}

migrate()
