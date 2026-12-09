import { useAppKitNetwork } from "@reown/appkit/react";
import { useSPLTransfer } from "./useSPLTransfer";
import { useEVMTransfer } from "./useEVMTransfer";
import type { TokenConfig } from "@/constants/tokens";

export type ChainType = "solana" | "evm";

export interface NormalizedTransfer {
  address: string | undefined;
  isConnected: boolean;
  nativeBalance: number | null;
  /** The connected network's native currency, such as ETH, POL or SOL; empty while no network is known. */
  nativeSymbol: string;
  tokenBalances: {
    symbol: string;
    contractAddress: string;
    // null when unknown (still loading or the read failed), not 0
    balance: number | null;
    logoUrl?: string;
  }[];
  supportedTokens: TokenConfig[];
  chain: ChainType;
  fetchBalances: () => Promise<void>;
}

export interface UseTransferParams {
  solanaTokens?: TokenConfig[];
  evmTokens?: TokenConfig[];
}

/** The payer's balances on the connected network. Payments are sent by useExecutePayment. */
export function useTransfer({
  solanaTokens = [],
  evmTokens = [],
}: UseTransferParams = {}): NormalizedTransfer {
  const { caipNetwork } = useAppKitNetwork();
  const nativeSymbol = caipNetwork?.nativeCurrency?.symbol ?? "";

  // Hooks are unconditionally called with the dynamic token arrays
  const solana = useSPLTransfer(solanaTokens);
  const evm = useEVMTransfer(evmTokens);

  const isSolana = caipNetwork?.caipNetworkId?.startsWith("solana:");

  if (isSolana) {
    return {
      address: solana.address,
      isConnected: solana.isConnected,
      nativeBalance: solana.solBalance,
      nativeSymbol,
      tokenBalances: solana.tokenBalances.map((t) => ({
        symbol: t.symbol,
        contractAddress: t.mint,
        balance: t.balance,
        logoUrl: t.logoUrl,
      })),
      supportedTokens: solanaTokens,
      chain: "solana",
      fetchBalances: solana.fetchBalances,
    };
  }

  return {
    address: evm.address,
    isConnected: evm.isConnected,
    nativeBalance: evm.nativeBalance,
    nativeSymbol,
    tokenBalances: evm.tokenBalances,
    supportedTokens: evmTokens,
    chain: "evm",
    fetchBalances: evm.fetchBalances,
  };
}
