-- Shop System Schema
-- Run this in Supabase SQL Editor

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('clothing', 'toys', 'feeding', 'bath', 'nursery', 'safety', 'health', 'books')),
  image_url TEXT,
  stock_quantity INTEGER DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cart table
CREATE TABLE IF NOT EXISTS cart (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  shipping_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_available ON products(is_available);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for products (everyone can view)
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
CREATE POLICY "Products are viewable by everyone"
  ON products FOR SELECT
  USING (true);

-- RLS Policies for cart
DROP POLICY IF EXISTS "Users can view their own cart" ON cart;
CREATE POLICY "Users can view their own cart"
  ON cart FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert into their own cart" ON cart;
CREATE POLICY "Users can insert into their own cart"
  ON cart FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own cart" ON cart;
CREATE POLICY "Users can update their own cart"
  ON cart FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete from their own cart" ON cart;
CREATE POLICY "Users can delete from their own cart"
  ON cart FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for orders
DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own orders" ON orders;
CREATE POLICY "Users can create their own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for order_items
DROP POLICY IF EXISTS "Users can view their own order items" ON order_items;
CREATE POLICY "Users can view their own order items"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Insert sample products
INSERT INTO products (name, description, price, category, image_url, stock_quantity, is_available) VALUES
('Baby Onesie Set (3-Pack)', 'Soft cotton onesies for newborns', 24.99, 'clothing', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400', 50, true),
('Organic Cotton Sleepsuit', 'Comfortable sleepsuit for babies', 19.99, 'clothing', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400', 30, true),
('Baby Socks (5-Pair)', 'Non-slip baby socks', 12.99, 'clothing', 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400', 100, true),

('Plush Teddy Bear', 'Soft and cuddly teddy bear', 15.99, 'toys', 'https://images.unsplash.com/photo-1551069613-1904dbdcda11?w=400', 40, true),
('Wooden Blocks Set', 'Educational wooden building blocks', 29.99, 'toys', 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400', 25, true),
('Musical Mobile', 'Soothing crib mobile with music', 34.99, 'toys', 'https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=400', 20, true),
('Activity Play Mat', 'Interactive play mat with toys', 49.99, 'toys', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400', 15, true),

('Baby Bottles (4-Pack)', 'Anti-colic baby bottles', 22.99, 'feeding', 'https://images.unsplash.com/photo-1591650785198-68d1b0c86168?w=400', 60, true),
('Silicone Bibs Set', 'Easy-clean silicone bibs', 16.99, 'feeding', 'https://images.unsplash.com/photo-1578070181910-f1e514afdd08?w=400', 45, true),
('High Chair', 'Adjustable baby high chair', 89.99, 'feeding', 'https://images.unsplash.com/photo-1586339277861-b0b895343ba5?w=400', 10, true),
('Feeding Bowl Set', 'BPA-free feeding bowls', 18.99, 'feeding', 'https://images.unsplash.com/photo-1608181715273-e9797cf4fe70?w=400', 35, true),

('Baby Bath Tub', 'Ergonomic baby bathtub', 32.99, 'bath', 'https://images.unsplash.com/photo-1584555684040-bad07f5e5c51?w=400', 20, true),
('Hooded Towel Set', 'Soft hooded bath towels', 24.99, 'bath', 'https://images.unsplash.com/photo-1620843002805-05a08cb72f57?w=400', 40, true),
('Bath Toys Set', 'Fun floating bath toys', 14.99, 'bath', 'https://images.unsplash.com/photo-1563396983906-b3795482a59a?w=400', 55, true),

('Crib Mattress', 'Hypoallergenic crib mattress', 129.99, 'nursery', 'https://images.unsplash.com/photo-1583771113134-8c5d62f3d8e4?w=400', 12, true),
('Nursery Lamp', 'Soft night light for nursery', 27.99, 'nursery', 'https://images.unsplash.com/photo-1554995807-9f6c0c89e1a6?w=400', 30, true),
('Diaper Organizer', 'Multi-pocket diaper organizer', 21.99, 'nursery', 'https://images.unsplash.com/photo-1591048640726-7a90db8f1e5f?w=400', 25, true),

('Baby Monitor', 'Video baby monitor with night vision', 149.99, 'safety', 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=400', 18, true),
('Safety Gates (2-Pack)', 'Pressure-mounted safety gates', 59.99, 'safety', 'https://images.unsplash.com/photo-1606041011872-596597976b25?w=400', 22, true),
('Outlet Covers (20-Pack)', 'Baby-proof outlet covers', 9.99, 'safety', 'https://images.unsplash.com/photo-1595019172426-0bc6799b2cfe?w=400', 80, true),

('Digital Thermometer', 'Quick-read baby thermometer', 19.99, 'health', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', 40, true),
('Nasal Aspirator', 'Gentle nasal aspirator', 12.99, 'health', 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=400', 50, true),
('Baby First Aid Kit', 'Complete baby first aid kit', 34.99, 'health', 'https://images.unsplash.com/photo-1563213126-a4273aed2016?w=400', 28, true),

('Baby Board Books Set', 'Touch and feel board books', 19.99, 'books', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', 45, true),
('Bedtime Stories Collection', 'Classic bedtime story books', 24.99, 'books', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400', 38, true)
ON CONFLICT DO NOTHING;

-- Enable real-time for cart updates
ALTER PUBLICATION supabase_realtime ADD TABLE cart;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- Function to get cart total
CREATE OR REPLACE FUNCTION get_cart_total(p_user_id UUID)
RETURNS DECIMAL AS $$
DECLARE
  total DECIMAL;
BEGIN
  SELECT COALESCE(SUM(p.price * c.quantity), 0)
  INTO total
  FROM cart c
  JOIN products p ON c.product_id = p.id
  WHERE c.user_id = p_user_id;
  
  RETURN total;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get cart item count
CREATE OR REPLACE FUNCTION get_cart_count(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  item_count INTEGER;
BEGIN
  SELECT COALESCE(SUM(quantity), 0)
  INTO item_count
  FROM cart
  WHERE user_id = p_user_id;
  
  RETURN item_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
