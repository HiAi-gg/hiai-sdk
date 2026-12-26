import Stripe from 'stripe';

export class StripeService {
  private stripe: Stripe | null = null;

  constructor(secretKey?: string, config?: Stripe.StripeConfig) {
    if (secretKey) {
      this.stripe = new Stripe(secretKey, config);
    }
  }

  public get client(): Stripe | null {
    return this.stripe;
  }

  public isConfigured(): boolean {
    return this.stripe !== null;
  }

  public async createCustomer(email: string, metadata?: Stripe.MetadataParam) {
    if (!this.stripe) throw new Error('Stripe not configured');
    return this.stripe.customers.create({ email, metadata });
  }

  public async createCheckoutSession(params: Stripe.Checkout.SessionCreateParams) {
    if (!this.stripe) throw new Error('Stripe not configured');
    return this.stripe.checkout.sessions.create(params);
  }

  public async cancelSubscription(subscriptionId: string) {
    if (!this.stripe) throw new Error('Stripe not configured');
    return this.stripe.subscriptions.cancel(subscriptionId);
  }

  public async getSubscription(subscriptionId: string) {
    if (!this.stripe) throw new Error('Stripe not configured');
    return this.stripe.subscriptions.retrieve(subscriptionId);
  }
}
