import { Product, ProductFormData, Collection } from '@/types/product';

export class ProductService {
  private static readonly STORAGE_KEY = 'beenas_products';
  private static readonly COLLECTIONS_STORAGE_KEY = 'beenas_collections';
  private static products: Product[] = [];
  private static collections: Collection[] = [];

  // Initialize products and collections from localStorage or default data
  static {
    this.loadProducts();
    this.loadCollections();
  }

  private static loadProducts(): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        this.products = [];
        return;
      }
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsedProducts = JSON.parse(stored);
        if (Array.isArray(parsedProducts) && parsedProducts.length > 0) {
          this.products = parsedProducts.map((p: any) => ({
            ...p,
            createdAt: new Date(p.createdAt),
            updatedAt: new Date(p.updatedAt || new Date())
          }));
        } else {
          this.products = [];
          this.saveProducts();
        }
      } else {
        this.products = [];
        this.saveProducts();
      }
    } catch (error) {
      console.error('Error loading products from localStorage:', error);
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        try {
          const backup = JSON.parse(stored);
          if (Array.isArray(backup) && backup.length > 0) {
            this.products = backup.map((p: any) => ({
              ...p,
              createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
              updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date()
            }));
            return;
          }
        } catch (e) {
          console.error('Failed to recover products from localStorage:', e);
        }
      }
      this.products = [];
      this.saveProducts();
    }
  }

  private static saveProducts(): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('localStorage not available');
        return;
      }
      
      const serialized = JSON.stringify(this.products);
      
      try {
        localStorage.setItem(this.STORAGE_KEY, serialized);
        console.log('Products saved to localStorage:', this.products.length, 'products');
        
        const verify = localStorage.getItem(this.STORAGE_KEY);
        if (verify) {
          const parsed = JSON.parse(verify);
          console.log('Verified save - products in localStorage:', parsed.length);
        }
      } catch (quotaError: any) {
        if (quotaError.name === 'QuotaExceededError' || quotaError.code === 22) {
          console.error('LocalStorage quota exceeded. Attempting to clear old data...');
          
          const currentSize = new Blob([serialized]).size;
          const maxSize = 5 * 1024 * 1024;
          console.error(`Data size: ${(currentSize / 1024 / 1024).toFixed(2)} MB`);
          
          if (this.products.length > 0) {
            const oldProducts = [...this.products];
            this.products = oldProducts.slice(-50);
            console.warn(`Reduced products from ${oldProducts.length} to ${this.products.length} to fit in localStorage`);
            
            try {
              const reducedSerialized = JSON.stringify(this.products);
              localStorage.setItem(this.STORAGE_KEY, reducedSerialized);
              console.log('Saved reduced product list');
            } catch (e) {
              console.error('Still cannot save after reduction. Clearing all products.');
              this.products = [];
              localStorage.removeItem(this.STORAGE_KEY);
            }
          }
          
          throw new Error('LocalStorage quota exceeded. Some products may have been removed to free space.');
        }
        throw quotaError;
      }
    } catch (error: any) {
      console.error('Error saving products to localStorage:', error);
      throw error;
    }
  }

  private static loadCollections(): void {
    try {
      const stored = localStorage.getItem(this.COLLECTIONS_STORAGE_KEY);
      if (stored) {
        const parsedCollections = JSON.parse(stored);
        // Convert date strings back to Date objects
        this.collections = parsedCollections.map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt)
        }));
      } else {
        // Initialize with default collections if no stored data
        this.collections = [
          {
            id: 'spring-2024',
            name: 'Spring 2024',
            description: 'Fresh and vibrant pieces for the new season',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'summer-elegance',
            name: 'Summer Elegance',
            description: 'Sophisticated summer styles',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'autumn-classics',
            name: 'Autumn Classics',
            description: 'Timeless pieces for fall',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'winter-luxury',
            name: 'Winter Luxury',
            description: 'Luxurious winter collection',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'dresses',
            name: 'Dresses',
            description: 'Elegant dresses for every occasion',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'tops',
            name: 'Tops',
            description: 'Stylish tops and blouses',
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ];
        this.saveCollections();
      }
    } catch (error) {
      console.error('Error loading collections from localStorage:', error);
      // Fallback to default collections
      this.collections = [
        {
          id: 'spring-2024',
          name: 'Spring 2024',
          description: 'Fresh and vibrant pieces for the new season',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      this.saveCollections();
    }
  }

  private static saveCollections(): void {
    try {
      localStorage.setItem(this.COLLECTIONS_STORAGE_KEY, JSON.stringify(this.collections));
    } catch (error) {
      console.error('Error saving collections to localStorage:', error);
    }
  }

  static reloadProducts(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const parsedProducts = JSON.parse(stored);
          if (Array.isArray(parsedProducts)) {
            this.products = parsedProducts.map((p: any) => ({
              ...p,
              createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
              updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date()
            }));
            console.log('Reloaded products from localStorage:', this.products.length);
            if (this.products.length > 0) {
              console.log('Sample product:', {
                id: this.products[0].id,
                name: this.products[0].name,
                price: this.products[0].price
              });
            }
          } else {
            this.products = [];
            console.log('No valid products array in localStorage');
          }
        } else {
          this.products = [];
          console.log('No products in localStorage');
        }
      } catch (error) {
        console.error('Error reloading products:', error);
        this.loadProducts();
      }
    }
  }

  static getAllProducts(): Product[] {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const parsedProducts = JSON.parse(stored);
          if (Array.isArray(parsedProducts)) {
            this.products = parsedProducts.map((p: any) => ({
              ...p,
              createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
              updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date()
            }));
            console.log('getAllProducts: Loaded', this.products.length, 'products from localStorage');
          } else {
            this.products = [];
          }
        } else {
          this.products = [];
        }
      } catch (e) {
        console.error('Error parsing products from localStorage:', e);
        this.products = [];
      }
    }
    const sorted = [...this.products].sort((a, b) => {
      const aSerial = a.serialNumber ?? Number.MAX_SAFE_INTEGER;
      const bSerial = b.serialNumber ?? Number.MAX_SAFE_INTEGER;
      if (aSerial !== bSerial) {
        return aSerial - bSerial;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return sorted;
  }

  static getProductById(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  static getProductsByCollection(collectionId: string): Product[] {
    const filtered = this.products.filter(p => p.collection === collectionId);
    return filtered.sort((a, b) => {
      const aSerial = a.serialNumber ?? Number.MAX_SAFE_INTEGER;
      const bSerial = b.serialNumber ?? Number.MAX_SAFE_INTEGER;
      if (aSerial !== bSerial) {
        return aSerial - bSerial;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  static getProductsByCategory(category: string): Product[] {
    const filtered = this.products.filter(p => p.category === category);
    return filtered.sort((a, b) => {
      const aSerial = a.serialNumber ?? Number.MAX_SAFE_INTEGER;
      const bSerial = b.serialNumber ?? Number.MAX_SAFE_INTEGER;
      if (aSerial !== bSerial) {
        return aSerial - bSerial;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  static createProduct(data: ProductFormData, images: string[]): Product {
    const defaultImages = data.colorVariants?.[0]?.images || images || [];
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: data.name || '',
      price: data.price || 0,
      originalPrice: data.originalPrice || 0,
      description: data.description || '',
      category: data.category || '',
      collection: data.collection || '',
      sizes: data.sizes || [],
      colors: data.colors || [],
      materials: data.materials || [],
      care: data.care || [],
      features: data.features || [],
      isNew: data.isNew || false,
      isBestSeller: data.isBestSeller || false,
      isOnSale: data.isOnSale || false,
      inStock: data.inStock !== undefined ? data.inStock : true,
      stockCount: data.stockCount || 0,
      serialNumber: data.serialNumber,
      images: defaultImages,
      colorVariants: data.colorVariants || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log('Creating product:', {
      id: newProduct.id,
      name: newProduct.name,
      price: newProduct.price,
      collection: newProduct.collection,
      category: newProduct.category,
      colorVariants: newProduct.colorVariants.length
    });

    this.products.push(newProduct);
    console.log('Product added to array, total products:', this.products.length);
    
    try {
      this.saveProducts();
      
      const verify = localStorage.getItem(this.STORAGE_KEY);
      if (!verify) {
        console.error('localStorage is empty after save, retrying...');
        this.saveProducts();
      } else {
        const parsed = JSON.parse(verify);
        const found = parsed.find((p: any) => p.id === newProduct.id);
        if (!found) {
          console.error('Product not found in localStorage after save, retrying...');
          this.saveProducts();
        } else {
          console.log('Product verified in localStorage:', found.name);
        }
      }
    } catch (error: any) {
      console.error('Error saving product:', error);
      if (error.message && error.message.includes('quota')) {
        this.optimizeStorage();
        try {
          this.saveProducts();
          console.log('Retried save after optimization');
        } catch (retryError) {
          throw new Error('Storage is full. Please clear old products using the "Clear Storage" button.');
        }
      } else {
        throw error;
      }
    }
    
    return newProduct;
  }

  static updateProduct(id: string, data: Partial<ProductFormData>, images?: string[]): boolean {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;

    const defaultImages = data.colorVariants?.[0]?.images || images || this.products[index].images || [];
    this.products[index] = {
      ...this.products[index],
      ...data,
      images: defaultImages,
      colorVariants: data.colorVariants || this.products[index].colorVariants || [],
      updatedAt: new Date()
    };

    this.saveProducts();
    if (typeof window !== 'undefined' && window.localStorage) {
      const verify = localStorage.getItem(this.STORAGE_KEY);
      if (!verify || !verify.includes(id)) {
        console.error('Product update verification failed. Retrying...');
        this.saveProducts();
      }
    }
    return true;
  }

  static deleteProduct(id: string): boolean {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;

    this.products.splice(index, 1);
    this.saveProducts();
    if (typeof window !== 'undefined' && window.localStorage) {
      const verify = localStorage.getItem(this.STORAGE_KEY);
      if (verify && verify.includes(id)) {
        console.error('Product delete verification failed. Retrying...');
        this.saveProducts();
      }
    }
    return true;
  }

  static moveProductToCollection(productId: string, collectionId: string): boolean {
    const product = this.products.find(p => p.id === productId);
    if (!product) return false;

    product.collection = collectionId;
    product.updatedAt = new Date();
    this.saveProducts();
    return true;
  }

  static duplicateProduct(id: string): Product | null {
    const original = this.products.find(p => p.id === id);
    if (!original) return null;

    const duplicate: Product = {
      ...original,
      id: `prod-${Date.now()}`,
      name: `${original.name} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.products.push(duplicate);
    this.saveProducts();
    return duplicate;
  }

  // Collection Management
  static getAllCollections(): Collection[] {
    return [...this.collections];
  }

  static getCollectionById(id: string): Collection | undefined {
    return this.collections.find(c => c.id === id);
  }

  static createCollection(name: string, description: string, image?: string): Collection {
    const newCollection: Collection = {
      id: `col-${Date.now()}`,
      name,
      description,
      image,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.collections.push(newCollection);
    this.saveCollections();
    return newCollection;
  }

  static updateCollection(id: string, name: string, description: string, image?: string): boolean {
    const index = this.collections.findIndex(c => c.id === id);
    if (index === -1) return false;

    this.collections[index] = {
      ...this.collections[index],
      name,
      description,
      ...(image && { image }),
      updatedAt: new Date()
    };

    this.saveCollections();
    return true;
  }

  static deleteCollection(id: string): boolean {
    const index = this.collections.findIndex(c => c.id === id);
    if (index === -1) return false;

    // Move all products from this collection to 'Uncategorized'
    this.products.forEach(product => {
      if (product.collection === id) {
        product.collection = 'uncategorized';
        product.updatedAt = new Date();
      }
    });

    this.collections.splice(index, 1);
    this.saveProducts(); // Save products since we updated them
    this.saveCollections();
    return true;
  }

  // Bulk Operations
  static bulkUpdateProducts(productIds: string[], updates: Partial<ProductFormData>): number {
    let updatedCount = 0;
    
    productIds.forEach(id => {
      const index = this.products.findIndex(p => p.id === id);
      if (index !== -1) {
        this.products[index] = {
          ...this.products[index],
          ...updates,
          updatedAt: new Date()
        };
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      this.saveProducts();
    }
    return updatedCount;
  }

  static bulkMoveToCollection(productIds: string[], collectionId: string): number {
    let movedCount = 0;
    
    productIds.forEach(id => {
      if (this.moveProductToCollection(id, collectionId)) {
        movedCount++;
      }
    });

    return movedCount;
  }

  static bulkDelete(productIds: string[]): number {
    let deletedCount = 0;
    
    productIds.forEach(id => {
      if (this.deleteProduct(id)) {
        deletedCount++;
      }
    });

    if (deletedCount > 0) {
      this.saveProducts();
    }

    return deletedCount;
  }

  // Search and Filter
  static searchProducts(query: string): Product[] {
    const lowercaseQuery = query.toLowerCase();
    const filtered = this.products.filter(product =>
      product.name.toLowerCase().includes(lowercaseQuery) ||
      product.description.toLowerCase().includes(lowercaseQuery) ||
      product.category.toLowerCase().includes(lowercaseQuery) ||
      product.collection.toLowerCase().includes(lowercaseQuery) ||
      product.materials.some(material => material.toLowerCase().includes(lowercaseQuery))
    );
    return filtered.sort((a, b) => {
      const aSerial = a.serialNumber ?? Number.MAX_SAFE_INTEGER;
      const bSerial = b.serialNumber ?? Number.MAX_SAFE_INTEGER;
      if (aSerial !== bSerial) {
        return aSerial - bSerial;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  static filterProducts(filters: {
    category?: string;
    collection?: string;
    inStock?: boolean;
    isNew?: boolean;
    isBestSeller?: boolean;
    isOnSale?: boolean;
    priceRange?: { min: number; max: number };
  }): Product[] {
    const filtered = this.products.filter(product => {
      if (filters.category && product.category !== filters.category) return false;
      if (filters.collection && product.collection !== filters.collection) return false;
      if (filters.inStock !== undefined && product.inStock !== filters.inStock) return false;
      if (filters.isNew !== undefined && product.isNew !== filters.isNew) return false;
      if (filters.isBestSeller !== undefined && product.isBestSeller !== filters.isBestSeller) return false;
      if (filters.isOnSale !== undefined && product.isOnSale !== filters.isOnSale) return false;
      if (filters.priceRange) {
        if (product.price < filters.priceRange.min || product.price > filters.priceRange.max) return false;
      }
      return true;
    });
    return filtered.sort((a, b) => {
      const aSerial = a.serialNumber ?? Number.MAX_SAFE_INTEGER;
      const bSerial = b.serialNumber ?? Number.MAX_SAFE_INTEGER;
      if (aSerial !== bSerial) {
        return aSerial - bSerial;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  // Statistics
  static getProductStats() {
    const total = this.products.length;
    const inStock = this.products.filter(p => p.inStock).length;
    const outOfStock = total - inStock;
    const newProducts = this.products.filter(p => p.isNew).length;
    const bestSellers = this.products.filter(p => p.isBestSeller).length;
    const onSale = this.products.filter(p => p.isOnSale).length;

    const categoryBreakdown = this.products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const collectionBreakdown = this.products.reduce((acc, product) => {
      acc[product.collection] = (acc[product.collection] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      inStock,
      outOfStock,
      newProducts,
      bestSellers,
      onSale,
      categoryBreakdown,
      collectionBreakdown
    };
  }

  static clearAllProducts(): void {
    this.products = [];
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  static clearLocalStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.removeItem(this.STORAGE_KEY);
        localStorage.removeItem(this.COLLECTIONS_STORAGE_KEY);
        this.products = [];
        this.collections = [];
        console.log('LocalStorage cleared successfully');
      } catch (error) {
        console.error('Error clearing localStorage:', error);
      }
    }
  }

  static optimizeStorage(): void {
    if (this.products.length > 100) {
      const sorted = [...this.products].sort((a, b) => {
        const aTime = new Date(a.updatedAt).getTime();
        const bTime = new Date(b.updatedAt).getTime();
        return bTime - aTime;
      });
      this.products = sorted.slice(0, 100);
      this.saveProducts();
      console.log('Optimized storage: kept only 100 most recent products');
    }
  }
}