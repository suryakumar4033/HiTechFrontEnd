import { HttpHandlerFn, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { of, delay } from 'rxjs';
import { environment } from '../../../environments/environment';

const delayMs = 200;

const generateId = () => Math.random().toString(36).substring(2, 15);

const categories = [
  { id: 'cat1', name: 'Smartphones', slug: 'smartphones', description: 'Latest smartphones', icon: 'phone', image_url: null, parent_id: null, sort_order: 1, is_active: true, created_at: '2024-01-01' },
  { id: 'cat2', name: 'Accessories', slug: 'accessories', description: 'Phone accessories', icon: 'headphones', image_url: null, parent_id: null, sort_order: 2, is_active: true, created_at: '2024-01-01' },
  { id: 'cat3', name: 'Tablets', slug: 'tablets', description: 'Tablets and iPads', icon: 'tablet', image_url: null, parent_id: null, sort_order: 3, is_active: true, created_at: '2024-01-01' },
];

const brands = [
  { id: 'b1', name: 'Apple', slug: 'apple', logo_url: null, is_active: true, sort_order: 1, created_at: '2024-01-01' },
  { id: 'b2', name: 'Samsung', slug: 'samsung', logo_url: null, is_active: true, sort_order: 2, created_at: '2024-01-01' },
  { id: 'b3', name: 'OnePlus', slug: 'oneplus', logo_url: null, is_active: true, sort_order: 3, created_at: '2024-01-01' },
  { id: 'b4', name: 'Xiaomi', slug: 'xiaomi', logo_url: null, is_active: true, sort_order: 4, created_at: '2024-01-01' },
];

const products = [
  { id: 'p1', name: 'iPhone 15 Pro', slug: 'iphone-15-pro', description: 'Apple iPhone 15 Pro with A17 Pro chip', short_description: 'The ultimate iPhone', category_id: 'cat1', brand_id: 'b1', our_price: 129900, mrp: 149900, wholesale_cost: 110000, competitor_amazon_price: 131000, competitor_flipkart_price: 130500, stock: 50, ram: '8GB', rom: '256GB', color: 'Natural Titanium', specifications: {}, key_features: ['A17 Pro chip', 'Titanium design', '5x Optical zoom'], tags: ['flagship', '5g'], rating: 4.8, review_count: 234, is_deal_of_day: true, is_featured: true, is_active: true, meta_title: null, meta_description: null, created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: 'p2', name: 'Samsung Galaxy S24 Ultra', slug: 'samsung-galaxy-s24-ultra', description: 'Samsung Galaxy S24 Ultra with AI features', short_description: 'AI-powered flagship', category_id: 'cat1', brand_id: 'b2', our_price: 119900, mrp: 139900, wholesale_cost: 100000, competitor_amazon_price: 121000, competitor_flipkart_price: 120500, stock: 35, ram: '12GB', rom: '256GB', color: 'Titanium Black', specifications: {}, key_features: ['Galaxy AI', 'S Pen included', '200MP camera'], tags: ['flagship', '5g'], rating: 4.7, review_count: 189, is_deal_of_day: false, is_featured: true, is_active: true, meta_title: null, meta_description: null, created_at: '2024-01-02', updated_at: '2024-01-02' },
  { id: 'p3', name: 'OnePlus 12', slug: 'oneplus-12', description: 'OnePlus 12 with Hasselblad camera', short_description: 'Flagship killer', category_id: 'cat1', brand_id: 'b3', our_price: 64999, mrp: 69999, wholesale_cost: 55000, competitor_amazon_price: 65999, competitor_flipkart_price: 65499, stock: 100, ram: '16GB', rom: '512GB', color: 'Flowy Emerald', specifications: {}, key_features: ['Snapdragon 8 Gen 3', '100W charging', 'Hasselblad camera'], tags: ['flagship', '5g'], rating: 4.6, review_count: 156, is_deal_of_day: true, is_featured: false, is_active: true, meta_title: null, meta_description: null, created_at: '2024-01-03', updated_at: '2024-01-03' },
  { id: 'p4', name: 'iPhone 15', slug: 'iphone-15', description: 'Apple iPhone 15 with Dynamic Island', short_description: 'Great everyday iPhone', category_id: 'cat1', brand_id: 'b1', our_price: 79900, mrp: 89900, wholesale_cost: 68000, competitor_amazon_price: 80500, competitor_flipkart_price: 80200, stock: 80, ram: '6GB', rom: '128GB', color: 'Black', specifications: {}, key_features: ['Dynamic Island', '48MP camera', 'A16 chip'], tags: ['5g'], rating: 4.5, review_count: 312, is_deal_of_day: false, is_featured: true, is_active: true, meta_title: null, meta_description: null, created_at: '2024-01-04', updated_at: '2024-01-04' },
  { id: 'p5', name: 'AirPods Pro 2', slug: 'airpods-pro-2', description: 'Apple AirPods Pro (2nd generation)', short_description: 'Active Noise Cancellation', category_id: 'cat2', brand_id: 'b1', our_price: 24900, mrp: 26900, wholesale_cost: 20000, competitor_amazon_price: 25200, competitor_flipkart_price: 25100, stock: 200, ram: null, rom: null, color: 'White', specifications: {}, key_features: ['Active Noise Cancellation', 'Spatial Audio', 'USB-C charging'], tags: ['audio', 'wireless'], rating: 4.8, review_count: 567, is_deal_of_day: false, is_featured: false, is_active: true, meta_title: null, meta_description: null, created_at: '2024-01-05', updated_at: '2024-01-05' },
  { id: 'p6', name: 'Samsung Galaxy Watch 6', slug: 'samsung-galaxy-watch-6', description: 'Samsung Galaxy Watch 6 Classic', short_description: 'Premium smartwatch', category_id: 'cat2', brand_id: 'b2', our_price: 34999, mrp: 39999, wholesale_cost: 28000, competitor_amazon_price: 35500, competitor_flipkart_price: 35200, stock: 60, ram: null, rom: null, color: 'Black', specifications: {}, key_features: ['Wear OS 4', 'BioActive Sensor', 'Rotating bezel'], tags: ['wearable'], rating: 4.4, review_count: 98, is_deal_of_day: false, is_featured: false, is_active: true, meta_title: null, meta_description: null, created_at: '2024-01-06', updated_at: '2024-01-06' },
];

const productImages = [
  { id: 'img1', product_id: 'p1', url: 'https://images.pexels.com/photos/6990804/pexels-photo-6990804.jpeg?auto=compress&cs=tinysrgb&w=600', alt_text: 'iPhone 15 Pro', sort_order: 0, is_primary: true, created_at: '2024-01-01' },
  { id: 'img2', product_id: 'p2', url: 'https://images.pexels.com/photos/1811972/pexels-photo-1811972.jpeg?auto=compress&cs=tinysrgb&w=600', alt_text: 'Samsung Galaxy S24', sort_order: 0, is_primary: true, created_at: '2024-01-02' },
  { id: 'img3', product_id: 'p3', url: 'https://images.pexels.com/photos/2529037/pexels-photo-2529037.jpeg?auto=compress&cs=tinysrgb&w=600', alt_text: 'OnePlus 12', sort_order: 0, is_primary: true, created_at: '2024-01-03' },
  { id: 'img4', product_id: 'p4', url: 'https://images.pexels.com/photos/3190580/pexels-photo-3190580.jpeg?auto=compress&cs=tinysrgb&w=600', alt_text: 'iPhone 15', sort_order: 0, is_primary: true, created_at: '2024-01-04' },
  { id: 'img5', product_id: 'p5', url: 'https://images.pexels.com/photos/3783488/pexels-photo-3783488.jpeg?auto=compress&cs=tinysrgb&w=600', alt_text: 'AirPods Pro', sort_order: 0, is_primary: true, created_at: '2024-01-05' },
  { id: 'img6', product_id: 'p6', url: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=600', alt_text: 'Galaxy Watch', sort_order: 0, is_primary: true, created_at: '2024-01-06' },
];

const serviceTypes = [
  { id: 'st1', name: 'Screen Replacement', description: 'Cracked or broken screen repair', base_price: 2999, is_onsite_eligible: false, category: 'repair', applicable_brands: null, is_active: true, sort_order: 1, created_at: '2024-01-01' },
  { id: 'st2', name: 'Battery Replacement', description: 'Replace worn-out battery', base_price: 1499, is_onsite_eligible: true, category: 'repair', applicable_brands: null, is_active: true, sort_order: 2, created_at: '2024-01-01' },
  { id: 'st3', name: 'Software Issues', description: 'OS and app troubleshooting', base_price: 499, is_onsite_eligible: true, category: 'diagnosis', applicable_brands: null, is_active: true, sort_order: 3, created_at: '2024-01-01' },
  { id: 'st4', name: 'Water Damage Repair', description: 'Fix water-damaged devices', base_price: 1999, is_onsite_eligible: false, category: 'repair', applicable_brands: null, is_active: true, sort_order: 4, created_at: '2024-01-01' },
];

const users = [
  { id: 'u1', email: 'admin@mobizone.com' },
  { id: 'u2', email: 'user@example.com' },
];

let addresses: Array<{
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
}> = [
  { id: 'a1', user_id: 'u2', name: 'John Doe', phone: '9876543210', line1: '123 Main Street', line2: 'Apt 4B', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', is_default: true, created_at: '2024-01-01' },
];

let cartItems: Array<{
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
}> = [];

let orders: Array<{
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
}> = [];

let orderItems: Array<{
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}> = [];

let serviceRequests: Array<{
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
}> = [];

type MockUser = { id: string; email: string };
let currentUser: MockUser | null = null;

function matchRoute(url: string, pattern: string): Record<string, string> | null {
  const urlParts = url.split('/').filter(Boolean);
  const patternParts = pattern.split('/').filter(Boolean);
  if (urlParts.length !== patternParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = urlParts[i];
    } else if (patternParts[i] !== urlParts[i]) {
      return null;
    }
  }
  return params;
}

function getMockResponse(url: string, method: string, body: unknown): unknown {
  const cleanUrl = url.replace(environment.apiUrl, '').replace('/api', '');

  if (method === 'POST' && cleanUrl === '/auth/login') {
    const { email } = body as { email: string };
    const user = users.find(u => u.email === email) ?? { id: generateId(), email };
    currentUser = user;
    const isAdmin = email.includes('admin');
    return {
      token: `mock-jwt-token-${user.id}`,
      user: { id: user.id, email: user.email },
      profile: { id: user.id, email: user.email, full_name: isAdmin ? 'Admin User' : 'Test User', phone: null, avatar_url: null, role: isAdmin ? 'admin' : 'customer', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    };
  }

  if (method === 'POST' && cleanUrl === '/auth/register') {
    const { email, fullName } = body as { email: string; fullName: string };
    const user = { id: generateId(), email };
    currentUser = user;
    return {
      token: `mock-jwt-token-${user.id}`,
      user: { id: user.id, email: user.email },
      profile: { id: user.id, email: user.email, full_name: fullName, phone: null, avatar_url: null, role: 'customer', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    };
  }

  if (method === 'GET' && cleanUrl === '/profile') {
    if (!currentUser) return { id: 'guest', email: 'guest@test.com', full_name: 'Guest', role: 'customer' };
    const isAdmin = currentUser.email.includes('admin');
    return { id: currentUser.id, email: currentUser.email, full_name: isAdmin ? 'Admin User' : 'Test User', phone: null, avatar_url: null, role: isAdmin ? 'admin' : 'customer', created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
  }

  if (method === 'GET' && cleanUrl === '/categories') return categories;
  if (method === 'GET' && cleanUrl === '/brands') return brands;

  if (method === 'GET' && cleanUrl === '/products') {
    return { data: products.map(p => ({ ...p, category: categories.find(c => c.id === p.category_id), brand: brands.find(b => b.id === p.brand_id), images: productImages.filter(img => img.product_id === p.id) })), count: products.length };
  }

  let params = matchRoute(cleanUrl, '/products/:slug');
  if (method === 'GET' && params) {
    const product = products.find(p => p.slug === params!['slug']);
    if (!product) return null;
    return { ...product, category: categories.find(c => c.id === product.category_id), brand: brands.find(b => b.id === product.brand_id), images: productImages.filter(img => img.product_id === product.id) };
  }

  params = matchRoute(cleanUrl, '/products/id/:id');
  if (method === 'GET' && params) {
    const product = products.find(p => p.id === params!['id']);
    if (!product) return null;
    return { ...product, category: categories.find(c => c.id === product.category_id), brand: brands.find(b => b.id === product.brand_id), images: productImages.filter(img => img.product_id === product.id) };
  }

  if (method === 'GET' && cleanUrl === '/products/featured') {
    const featured = products.filter(p => p.is_featured);
    return featured.map(p => ({ ...p, category: categories.find(c => c.id === p.category_id), brand: brands.find(b => b.id === p.brand_id), images: productImages.filter(img => img.product_id === p.id) }));
  }

  if (method === 'GET' && cleanUrl === '/products/deals') {
    const deals = products.filter(p => p.is_deal_of_day);
    return deals.map(p => ({ ...p, category: categories.find(c => c.id === p.category_id), brand: brands.find(b => b.id === p.brand_id), images: productImages.filter(img => img.product_id === p.id) }));
  }

  if (method === 'GET' && cleanUrl === '/cart') {
    return cartItems.map(item => ({ ...item, product: products.find(p => p.id === item.product_id) }));
  }

  if (method === 'POST' && cleanUrl === '/cart') {
    const { product_id, quantity } = body as { product_id: string; quantity: number };
    const existing = cartItems.find(i => i.product_id === product_id);
    if (existing) {
      existing.quantity += quantity ?? 1;
    } else {
      cartItems.push({ id: generateId(), user_id: currentUser?.id ?? 'u2', product_id, quantity: quantity ?? 1, created_at: new Date().toISOString() });
    }
    return { success: true };
  }

  params = matchRoute(cleanUrl, '/cart/:id');
  if (method === 'PUT' && params) {
    const { quantity } = body as { quantity: number };
    const item = cartItems.find(i => i.id === params!['id']);
    if (item) item.quantity = quantity;
    return { success: true };
  }
  if (method === 'DELETE' && params) {
    cartItems = cartItems.filter(i => i.id !== params!['id']);
    return { success: true };
  }

  if (method === 'DELETE' && cleanUrl === '/cart') {
    cartItems = [];
    return { success: true };
  }

  if (method === 'GET' && cleanUrl === '/addresses') return addresses;

  if (method === 'POST' && cleanUrl === '/addresses') {
    const addr = body as Omit<typeof addresses[0], 'id' | 'created_at'>;
    const newAddr = { ...addr, id: generateId(), created_at: new Date().toISOString() };
    if (newAddr.is_default) addresses.forEach(a => a.is_default = false);
    addresses.push(newAddr);
    return newAddr;
  }

  params = matchRoute(cleanUrl, '/addresses/:id');
  if (method === 'DELETE' && params) {
    addresses = addresses.filter(a => a.id !== params!['id']);
    return { success: true };
  }

  if (method === 'GET' && cleanUrl === '/orders') {
    return orders.map(o => ({ ...o, address: addresses.find(a => a.id === o.address_id), items: orderItems.filter(oi => oi.order_id === o.id) }));
  }

  if (method === 'GET' && cleanUrl === '/orders/all') {
    return orders.map(o => ({ ...o, address: addresses.find(a => a.id === o.address_id), items: orderItems.filter(oi => oi.order_id === o.id) }));
  }

  params = matchRoute(cleanUrl, '/orders/:id');
  if (method === 'GET' && params) {
    const order = orders.find(o => o.id === params!['id']);
    if (!order) return null;
    return { ...order, address: addresses.find(a => a.id === order.address_id), items: orderItems.filter(oi => oi.order_id === order.id) };
  }

  if (method === 'POST' && cleanUrl === '/orders') {
    const { addressId, deliveryType, paymentMode, paymentReference, notes } = body as {
      addressId: string | null;
      deliveryType: 'delivery' | 'pickup';
      paymentMode: 'cod' | 'upi' | 'bank_transfer';
      paymentReference?: string;
      notes?: string;
    };
    const subtotal = cartItems.reduce((sum, i) => {
      const prod = products.find(p => p.id === i.product_id);
      return sum + (prod?.our_price ?? 0) * i.quantity;
    }, 0);
    const deliveryFee = deliveryType === 'pickup' ? 0 : (subtotal > 5000 ? 0 : 99);
    const orderId = generateId();
    const orderNumber = `MZ${Date.now().toString().slice(-8)}`;
    orders.push({
      id: orderId,
      order_number: orderNumber,
      user_id: currentUser?.id ?? 'u2',
      address_id: addressId,
      delivery_type: deliveryType,
      payment_mode: paymentMode,
      payment_reference: paymentReference ?? null,
      payment_status: 'pending',
      status: 'placed',
      subtotal,
      delivery_fee: deliveryFee,
      discount: 0,
      total: subtotal + deliveryFee,
      notes: notes ?? null,
      admin_notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    for (const item of cartItems) {
      const prod = products.find(p => p.id === item.product_id);
      const img = productImages.find(img => img.product_id === item.product_id);
      orderItems.push({
        id: generateId(),
        order_id: orderId,
        product_id: item.product_id,
        product_name: prod?.name ?? 'Unknown',
        product_image: img?.url ?? null,
        quantity: item.quantity,
        unit_price: prod?.our_price ?? 0,
        total_price: (prod?.our_price ?? 0) * item.quantity,
        created_at: new Date().toISOString()
      });
    }
    cartItems = [];
    return { id: orderId, order_number: orderNumber };
  }

  if (method === 'PUT' && cleanUrl.startsWith('/orders/')) {
    const orderId = cleanUrl.split('/')[2];
    const order = orders.find(o => o.id === orderId);
    if (order) {
      const { status, adminNotes } = body as { status: typeof orders[0]['status']; adminNotes?: string };
      order.status = status;
      order.admin_notes = adminNotes ?? null;
      order.updated_at = new Date().toISOString();
    }
    return { success: true };
  }

  if (method === 'GET' && cleanUrl === '/service-types') return serviceTypes;
  if (method === 'GET' && cleanUrl === '/service-types/all') return serviceTypes;

  if (method === 'GET' && cleanUrl === '/service-requests') {
    return serviceRequests.map(r => ({ ...r, service_type: serviceTypes.find(st => st.id === r.service_type_id), address: addresses.find(a => a.id === r.address_id) }));
  }

  if (method === 'GET' && cleanUrl === '/service-requests/all') {
    return serviceRequests.map(r => ({ ...r, service_type: serviceTypes.find(st => st.id === r.service_type_id), address: addresses.find(a => a.id === r.address_id) }));
  }

  params = matchRoute(cleanUrl, '/service-requests/:id');
  if (method === 'GET' && params) {
    const req = serviceRequests.find(r => r.id === params!['id']);
    if (!req) return null;
    return { ...req, service_type: serviceTypes.find(st => st.id === req.service_type_id), address: addresses.find(a => a.id === req.address_id) };
  }

  if (method === 'POST' && cleanUrl === '/service-requests') {
    const { brand, model, serviceTypeId, issueDescription, scheduledDate, scheduledSlot, addressId, estimatedPrice } = body as {
      brand: string;
      model: string;
      serviceTypeId: string;
      issueDescription: string;
      scheduledDate: string;
      scheduledSlot: string;
      addressId: string;
      estimatedPrice: number;
    };
    const id = generateId();
    const requestNumber = `SR${Date.now().toString().slice(-8)}`;
    serviceRequests.push({
      id,
      request_number: requestNumber,
      user_id: currentUser?.id ?? 'u2',
      brand,
      model,
      service_type_id: serviceTypeId,
      issue_description: issueDescription,
      status: 'booked',
      scheduled_date: scheduledDate,
      scheduled_slot: scheduledSlot,
      address_id: addressId,
      technician_id: null,
      estimated_price: estimatedPrice,
      final_price: null,
      notes: null,
      admin_notes: null,
      technician_name: null,
      technician_phone: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    return { id, request_number: requestNumber };
  }

  if (method === 'PUT' && cleanUrl.startsWith('/service-requests/')) {
    const reqId = cleanUrl.split('/')[2];
    const req = serviceRequests.find(r => r.id === reqId);
    if (req) {
      const { status, technicianName, technicianPhone, finalPrice, adminNotes } = body as {
        status: typeof serviceRequests[0]['status'];
        technicianName?: string;
        technicianPhone?: string;
        finalPrice?: number;
        adminNotes?: string;
      };
      req.status = status;
      req.technician_name = technicianName ?? null;
      req.technician_phone = technicianPhone ?? null;
      req.final_price = finalPrice ?? null;
      req.admin_notes = adminNotes ?? null;
      req.updated_at = new Date().toISOString();
    }
    return { success: true };
  }

  if (method === 'GET' && cleanUrl.startsWith('/reviews/')) {
    const productId = cleanUrl.split('/')[2];
    return [{ id: 'r1', user_id: 'u2', product_id: productId, rating: 5, title: 'Excellent product', comment: 'Very happy with my purchase!', is_verified_purchase: true, created_at: new Date().toISOString(), profile: { full_name: 'John D.' } }];
  }

  return null;
}

export const mockInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  if (!environment.useMock || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const mockResponse = getMockResponse(req.url, req.method, req.body);
  if (mockResponse !== null) {
    return of(new HttpResponse({ body: mockResponse, status: 200 })).pipe(delay(delayMs));
  }

  return next(req);
};
