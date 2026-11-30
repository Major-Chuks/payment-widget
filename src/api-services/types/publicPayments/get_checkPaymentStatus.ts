type PaymentStatus = "submitted" | "pending" | "confirmed" | "failed";

export interface get_checkPaymentStatus {
  gateway_payment_id: string;
  transaction_ref: string;
  tx_hash: string;
  explorer_url: string;
  status: PaymentStatus;
  payer_token: {
    mint: string;
    symbol: string;
    amount_raw: string;
    amount: string;
  };
  denomination: string;
  // Known from submission on, in the token the payer paid with. For a direct
  // payment it's the exact fee recorded on chain; a swap's is an estimate
  service_fee?: string | null;
  service_fee_currency?: string | null;
  service_fee_approximate?: boolean;
  confirmations: number;
  error: string | null;
  confirmed_at: string;
  created_at: string;
}