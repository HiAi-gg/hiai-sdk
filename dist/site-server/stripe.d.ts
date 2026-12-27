import Stripe from 'stripe';
export declare class StripeService {
    private stripe;
    constructor(secretKey?: string, config?: Stripe.StripeConfig);
    get client(): Stripe | null;
    isConfigured(): boolean;
    createCustomer(email: string, metadata?: Stripe.MetadataParam): Promise<Stripe.Response<Stripe.Customer>>;
    createCheckoutSession(params: Stripe.Checkout.SessionCreateParams): Promise<Stripe.Response<Stripe.Checkout.Session>>;
    cancelSubscription(subscriptionId: string): Promise<Stripe.Response<Stripe.Subscription>>;
    getSubscription(subscriptionId: string): Promise<Stripe.Response<Stripe.Subscription>>;
}
