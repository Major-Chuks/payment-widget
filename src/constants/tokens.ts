// constants/tokens.ts
// A token the payer can pay with. Addresses come from each payment's options.
export interface TokenConfig {
    symbol: string;
    /** From the backend when it sends them; otherwise the balance hooks read them from the token contract. */
    decimals?: number;
    logoUrl?: string;
    chain: 'solana' | 'evm';
    mint?: string;      // Solana
    address?: string;   // EVM
}
