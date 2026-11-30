export interface get_paymentDetailsForPayer {
  product_title: string;
  description: string;
  images: ProductImage[];
  pay_link?: string;
  checkout_type?: string;
  // "deposits" for Deposit links and Deposit charges made by API
  kind?: string;
  // Who made the charge. "deposit_link": a dashboard Deposit link, whose
  // payer enters and can change the amount; its expires_at is the Deposit's
  // deadline from start to finish. "deposits": an API Deposit charge
  charge_source?: string;
  // Includes "awaiting_amount": a Deposit link where the payer hasn't
  // entered an amount yet
  charge_status?: string;
  // null while charge_status is "awaiting_amount". In the currency's
  // decimals ("49.99"), crypto without trailing zeros
  price: string | null;
  // Dashboard Deposit checkouts only: whether the payer can still set or
  // change the amount. false once a transaction has been submitted; preparing
  // a payment (/pay) doesn't lock it
  amount_editable?: boolean;
  // "active" or "inactive". An inactive Deposit's link still loads but can't
  // be paid; a deleted one returns 404
  status?: string;
  price_denomination: "crypto" | string;
  price_denomination_asset: Asset;
  customer_can_change_price: boolean;
  is_dynamic?: boolean;
  allows_token_swaps: boolean;
  allows_card_pay: boolean;
  crypto_options: CryptoOption[];
  swap_options?: SwapOptions;
  swap_networks: SwapOptions[];
  recipients: Recipient[];
  allows_multiple_sales: boolean;
  min_sales: number;
  max_sales: number;
  requires_customer_info: boolean;
  customer_info: CustomerInfo;
  redirect_option: "instant" | string;
  redirect_url: string;
  show_badge: boolean;
  primary_color: string;
  button_color: string;
  // Only set for dynamic payments (ISO 8601 or epoch). On a Deposit link
  // awaiting an amount it's the link's expiry, not a checkout countdown
  expires_at?: string | null;
  // Who the customer is paying: the business's company name, or the account
  // holder's full name. Sent for charge checkouts (POS and dynamic payment
  // links), not for plain payment links
  merchant?: { name: string } | null;
}

export interface ProductImage {
  id: string;
  url: string;
  created_at: string;
}

export interface Asset {
  id: string;
  slug?: string;
  code?: string;
  symbol?: string;
  title: string;
  logo: string;
}

// The service fee for paying one way, in the price's currency. It's taken out
// of the payment: the payer doesn't pay anything extra
export interface CheckoutServiceFee {
  // As the API sends it ("0.05"). null when the payer enters the amount (a
  // dashboard Deposit link, or a link where the payer sets the price): work it
  // out from the percentage
  service_fee?: string | null;
  // The price's currency, such as "USD"
  service_fee_currency?: string | null;
  // "1.00" for 1%
  service_fee_percentage?: string | null;
}

export interface SwapOptions extends CheckoutServiceFee {
  network_id: string;
  network: Network;
  provider: string;
  input_tokens_url: string;
}

export interface CryptoOption {
  id: string;
  slug: string;
  title: string;
  logo: string;
  networks: CryptoOptionNetwork[];
}

// A network a token can be paid on directly
export interface CryptoOptionNetwork extends Network, CheckoutServiceFee {}

export interface Network {
  id: string;
  slug: string;
  title: string;
  logo: string;
  token_address?: string;
}

export interface SwapToken {
  mint: string;
  symbol: string;
  name: string;
  decimals: number;
  logo: string | null;
  pool_id: string;
  tvl: number;
}

export interface Recipient {
  network: Network;
  wallet_address: string;
}

export interface CustomerInfo {
  custom: CustomCustomerField[];
  system: SystemCustomerFields;
}

export interface CustomCustomerField {
  key: string;
  type: "text" | "select" | string;
  label: string;
  required: "0" | "1";
  description?: string | null;
  options?: string[];
}

export interface SystemCustomerFields {
  email: SystemField;
  phone: SystemField;
  name_and_shipping: SystemField;
}

export interface SystemField {
  type: "text" | "email" | "tel";
  label: string;
  required: "0" | "1";
}
