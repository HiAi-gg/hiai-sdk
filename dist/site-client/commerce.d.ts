import { type Cart, type CatalogQuery, type CatalogResult, type CheckoutStartResult, type Collection, type CommerceResult, type Product } from '../contracts/commerce';
import { type FetchImpl } from './http';
export interface CommerceFetchOptions {
    apiBase: string;
    fetch?: FetchImpl;
    siteSlug: string;
}
export declare function readStoredCartId(siteSlug: string): string | null;
export declare function writeStoredCartId(siteSlug: string, cartId: string): void;
export declare function createCommerceClient(opts: CommerceFetchOptions): {
    products: {
        list(query?: CatalogQuery): Promise<CommerceResult<CatalogResult>>;
        get(slug: string): Promise<CommerceResult<Product>>;
    };
    collections: {
        list(): Promise<CommerceResult<Collection[]>>;
        get(slug: string): Promise<CommerceResult<Collection>>;
    };
    cart: {
        get(cartId?: string | null): Promise<CommerceResult<Cart>>;
        add(input: {
            variantId: string;
            quantity?: number;
            cartId?: string;
        }): Promise<CommerceResult<Cart>>;
        update(input: {
            lineId: string;
            quantity: number;
            cartId?: string;
        }): Promise<CommerceResult<Cart>>;
        remove(input: {
            lineId: string;
            cartId?: string;
        }): Promise<CommerceResult<Cart>>;
        checkout(cartId?: string | null): Promise<CommerceResult<CheckoutStartResult>>;
    };
};
export type CommerceClient = ReturnType<typeof createCommerceClient>;
