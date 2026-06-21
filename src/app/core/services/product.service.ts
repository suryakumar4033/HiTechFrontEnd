import { Injectable, inject } from '@angular/core';
import { Product, ProductFilters, Category, Brand, Review } from '../models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = inject(ApiService);

  async getProducts(filters: ProductFilters = {}): Promise<{ data: Product[]; count: number }> {
    const params: Record<string, string | number | boolean | undefined> = {
      search: filters.search,
      category_id: filters.category_id,
      brand_id: filters.brand_id,
      min_price: filters.min_price,
      max_price: filters.max_price,
      ram: filters.ram,
      rom: filters.rom,
      min_rating: filters.min_rating,
      is_deal_of_day: filters.is_deal_of_day,
      sort_by: filters.sort_by,
      page: filters.page,
      page_size: filters.page_size
    };
    return this.api.get<{ data: Product[]; count: number }>('products', params);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      return await this.api.get<Product>(`products/${slug}`);
    } catch {
      return null;
    }
  }

  async getProductById(id: string): Promise<Product | null> {
    try {
      return await this.api.get<Product>(`products/id/${id}`);
    } catch {
      return null;
    }
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return this.api.get<Product[]>('products/featured');
  }

  async getDealsOfDay(): Promise<Product[]> {
    return this.api.get<Product[]>('products/deals');
  }

  async getRelatedProducts(categoryId: string, excludeId: string): Promise<Product[]> {
    return this.api.get<Product[]>(`products/related`, { category_id: categoryId, exclude_id: excludeId });
  }

  async getCategories(): Promise<Category[]> {
    return this.api.get<Category[]>('categories');
  }

  async getBrands(): Promise<Brand[]> {
    return this.api.get<Brand[]>('brands');
  }

  async getReviews(productId: string): Promise<Review[]> {
    return this.api.get<Review[]>(`reviews/${productId}`);
  }

  async createProduct(product: Partial<Product>): Promise<{ data: Product | null; error: string | null }> {
    try {
      const data = await this.api.post<Product>('products', product);
      return { data, error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to create product';
      return { data: null, error: msg };
    }
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<{ error: string | null }> {
    try {
      await this.api.put(`products/${id}`, product);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update product';
      return { error: msg };
    }
  }

  async deleteProduct(id: string): Promise<{ error: string | null }> {
    try {
      await this.api.delete(`products/${id}`);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to delete product';
      return { error: msg };
    }
  }

  async createCategory(cat: Partial<Category>): Promise<{ error: string | null }> {
    try {
      await this.api.post('categories', cat);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to create category';
      return { error: msg };
    }
  }

  async updateCategory(id: string, cat: Partial<Category>): Promise<{ error: string | null }> {
    try {
      await this.api.put(`categories/${id}`, cat);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update category';
      return { error: msg };
    }
  }

  async deleteCategory(id: string): Promise<{ error: string | null }> {
    try {
      await this.api.delete(`categories/${id}`);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to delete category';
      return { error: msg };
    }
  }

  async createBrand(brand: Partial<Brand>): Promise<{ error: string | null }> {
    try {
      await this.api.post('brands', brand);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to create brand';
      return { error: msg };
    }
  }

  async updateBrand(id: string, brand: Partial<Brand>): Promise<{ error: string | null }> {
    try {
      await this.api.put(`brands/${id}`, brand);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update brand';
      return { error: msg };
    }
  }

  async deleteBrand(id: string): Promise<{ error: string | null }> {
    try {
      await this.api.delete(`brands/${id}`);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to delete brand';
      return { error: msg };
    }
  }
}
