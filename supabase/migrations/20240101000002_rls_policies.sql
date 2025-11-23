-- Enable full access for authenticated users for MVP
-- In a real production app, you would restrict this based on roles (e.g., only managers can delete items)

-- Items
CREATE POLICY "Enable insert for authenticated users only" ON public.items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users only" ON public.items FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Enable delete for authenticated users only" ON public.items FOR DELETE TO authenticated USING (true);

-- Customers
CREATE POLICY "Enable insert for authenticated users only" ON public.customers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users only" ON public.customers FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Enable delete for authenticated users only" ON public.customers FOR DELETE TO authenticated USING (true);

-- Sales
CREATE POLICY "Enable insert for authenticated users only" ON public.sales FOR INSERT TO authenticated WITH CHECK (true);
-- Sales usually shouldn't be updated/deleted easily, but for MVP/correction:
CREATE POLICY "Enable update for authenticated users only" ON public.sales FOR UPDATE TO authenticated USING (true);

-- Sale Items
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for authenticated users" ON public.sale_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON public.sale_items FOR INSERT TO authenticated WITH CHECK (true);

-- Sale Payments
ALTER TABLE public.sale_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for authenticated users" ON public.sale_payments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON public.sale_payments FOR INSERT TO authenticated WITH CHECK (true);

-- Inventory Transactions
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for authenticated users" ON public.inventory_transactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON public.inventory_transactions FOR INSERT TO authenticated WITH CHECK (true);
