import { type CheckoutServiceFee } from "@/api-services/types/publicPayments/get_paymentDetailsForPayer";

// The service fee is taken out of the payment, so the payer never pays more
// than the price. Amounts are strings and are shown as the API sends them

export interface ServiceFee {
  service_fee?: string | null;
  service_fee_currency?: string | null;
  // Swaps: the fee is an estimate
  service_fee_approximate?: boolean | null;
}

export const SERVICE_FEE_EXPLANATION =
  "Taken out of the payment. You don't pay anything extra.";

/**
 * "≈ 0.013281 SOL" for a swap, "0.05 USD" otherwise; null when there's no fee
 * to show. `approxMark` is for places that can't show "≈", such as the PDF
 * receipt's built-in font.
 */
export const formatServiceFee = (
  fee: ServiceFee | null | undefined,
  approxMark = "≈",
): string | null => {
  if (!fee?.service_fee) return null;
  const currency = fee.service_fee_currency?.toUpperCase() ?? "";
  const mark = fee.service_fee_approximate ? `${approxMark} ` : "";
  return `${mark}${fee.service_fee} ${currency}`.trim();
};

const DECIMAL = /^\d+(\.\d+)?$/;

const toScaled = (value: string) => {
  const [whole, fraction = ""] = value.split(".");
  return { digits: BigInt(whole + fraction), scale: fraction.length };
};

/**
 * amount × percentage ÷ 100, rounded half up to the fee's decimals: 2 for fiat
 * and up to 6 for crypto (without trailing zeros). Worked out on the digits,
 * so there's no float error. null when either value isn't a plain decimal.
 */
export const estimateServiceFee = (
  amount: string,
  percentage: string,
  denomination: "fiat" | "crypto" | string,
): string | null => {
  const a = amount.trim();
  const p = percentage.trim();
  if (!DECIMAL.test(a) || !DECIMAL.test(p)) return null;

  const isCrypto = denomination === "crypto";
  const decimals = isCrypto ? 6 : 2;
  const x = toScaled(a);
  const y = toScaled(p);
  // ÷ 100 adds two decimal places
  const scale = x.scale + y.scale + 2;
  let product = x.digits * y.digits;

  if (scale > decimals) {
    const divisor = BigInt(10) ** BigInt(scale - decimals);
    const remainder = product % divisor;
    product /= divisor;
    if (remainder * BigInt(2) >= divisor) product += BigInt(1);
  } else {
    product *= BigInt(10) ** BigInt(decimals - scale);
  }

  const text = product.toString().padStart(decimals + 1, "0");
  const whole = text.slice(0, -decimals);
  let fraction = text.slice(-decimals);
  if (isCrypto) fraction = fraction.replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole;
};

/**
 * The fee for one way to pay, in the price's currency: as the API sent it, or
 * worked out from the percentage for an amount the payer enters.
 */
export const checkoutServiceFee = (
  option: CheckoutServiceFee,
  enteredAmount: string | null,
  denomination: "fiat" | "crypto" | string,
): string | null => {
  if (option.service_fee) return formatServiceFee(option);
  if (!enteredAmount || !option.service_fee_percentage) return null;
  const estimate = estimateServiceFee(
    enteredAmount,
    option.service_fee_percentage,
    denomination,
  );
  return estimate
    ? formatServiceFee({
        service_fee: estimate,
        service_fee_currency: option.service_fee_currency,
      })
    : null;
};
