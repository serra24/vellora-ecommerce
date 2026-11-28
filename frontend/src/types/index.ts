export interface Category {
  id: string;
  name: string;
  slug: string;
  parent?: string | null;
  description?: string;
  image_url?: string;
  children_count?: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  description?: string;
}

export interface ProductImage {
  id: string;
  image_url: string;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  additional_price: string;
  stock_quantity: number;
  final_price: string;
  is_in_stock: boolean;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  category: Category;
  brand?: Brand | null;
  base_price: string;
  discount_price?: string | null;
  current_price: string;
  has_discount: boolean;
  primary_image?: ProductImage | null;
  available_colors: { color_name: string; color_hex: string }[];
  available_sizes: string[];
  is_featured: boolean;
  in_stock: boolean;
}

export interface ProductDetail extends ProductListItem {
  description: string;
  details: Record<string, string>;
  images: ProductImage[];
  variants: ProductVariant[];
  total_stock: number;
  meta_title?: string;
  meta_description?: string;
}

export interface CartItem {
  id: string;
  variant: {
    id: string;
    sku: string;
    size: string;
    color_name: string;
    color_hex: string;
    product_name: string;
    product_slug: string;
    image_url?: string | null;
    final_price: string;
    stock_quantity: number;
  };
  quantity: number;
  line_total: string;
}

export interface CartData {
  id: string;
  items: CartItem[];
  subtotal: string;
  discount_amount: string;
  coupon_code?: string | null;
  shipping_amount: string;
  total_amount: string;
  total_items: number;
}

export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone_number?: string | null;
  is_staff: boolean;
  created_at: string;
}
