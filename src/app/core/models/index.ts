export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: 'admin' | 'customer' | 'technician';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  category_id: string | null;
  brand_id: string | null;
  our_price: number;
  mrp: number | null;
  wholesale_cost: number | null;
  competitor_amazon_price: number | null;
  competitor_flipkart_price: number | null;
  stock: number;
  ram: string | null;
  rom: string | null;
  color: string | null;
  specifications: Record<string, unknown>;
  key_features: string[] | null;
  tags: string[] | null;
  rating: number;
  review_count: number;
  is_deal_of_day: boolean;
  is_featured: boolean;
  is_active: boolean;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
  category?: Category;
  brand?: Brand;
  images?: ProductImage[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
  product?: Product;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  address_id: string | null;
  delivery_type: 'delivery' | 'pickup';
  payment_mode: 'cod' | 'upi' | 'bank_transfer';
  payment_reference: string | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  status: 'placed' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  notes: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  address?: Address;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  profile?: { full_name: string | null };
}

export interface ServiceType {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_onsite_eligible: boolean;
  category: 'repair' | 'maintenance' | 'diagnosis';
  applicable_brands: string[] | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  request_number: string;
  user_id: string;
  brand: string;
  model: string;
  service_type_id: string | null;
  issue_description: string | null;
  status: 'booked' | 'technician_assigned' | 'in_progress' | 'at_service_center' | 'completed' | 'delivered' | 'cancelled';
  scheduled_date: string | null;
  scheduled_slot: string | null;
  address_id: string | null;
  technician_id: string | null;
  estimated_price: number | null;
  final_price: number | null;
  notes: string | null;
  admin_notes: string | null;
  technician_name: string | null;
  technician_phone: string | null;
  created_at: string;
  updated_at: string;
  service_type?: ServiceType;
  address?: Address;
}

export interface ProductFilters {
  search?: string;
  category_id?: string;
  brand_id?: string;
  min_price?: number;
  max_price?: number;
  ram?: string;
  rom?: string;
  min_rating?: number;
  is_deal_of_day?: boolean;
  sort_by?: 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'popularity';
  page?: number;
  page_size?: number;
}
