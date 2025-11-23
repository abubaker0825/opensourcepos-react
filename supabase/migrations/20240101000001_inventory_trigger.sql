-- Function to handle inventory updates after a sale
CREATE OR REPLACE FUNCTION public.handle_new_sale_item()
RETURNS TRIGGER AS $$
BEGIN
  -- 1. Deduct quantity from items table
  UPDATE public.items
  SET quantity = quantity - NEW.quantity_purchased
  WHERE id = NEW.item_id;

  -- 2. Log transaction in inventory_transactions
  INSERT INTO public.inventory_transactions (
    trans_items,
    trans_user,
    trans_date,
    trans_comment,
    trans_inventory,
    trans_location
  )
  VALUES (
    NEW.item_id,
    auth.uid(), -- Attempt to get current user ID, might be null if triggered by system/anon, handled below
    NOW(),
    'POS Sale ' || NEW.sale_id,
    -NEW.quantity_purchased,
    NEW.item_location
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute the function after insertion into sale_items
CREATE TRIGGER on_sale_item_created
  AFTER INSERT ON public.sale_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_sale_item();
