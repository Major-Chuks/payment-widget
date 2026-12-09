import { useCallback } from "react";
import { useAppKitAccount } from "@reown/appkit/react";
import { useReadContracts, useBalance } from "wagmi";
import { formatUnits, erc20Abi } from "viem";
import type { TokenConfig } from "@/constants/tokens";

export interface TokenBalance {
    symbol: string;
    contractAddress: string;
    // null while loading or when the read failed, so it isn't mistaken for 0
    balance: number | null;
    logoUrl?: string;
}

/** The payer's native and token balances on the connected EVM network. Payments are sent by useExecutePayment. */
export function useEVMTransfer(tokens: TokenConfig[]) {
    const { address, isConnected } = useAppKitAccount();

    const { data: nativeBalanceData, refetch: refetchNative } = useBalance({
        address: address as `0x${string}`,
        query: { enabled: !!address },
    });

    // Each token's balance and its decimals, both read from the token contract.
    // Wagmi fetches again when the `contracts` array changes.
    const { data: erc20Data, refetch: refetchTokens } = useReadContracts({
        contracts: tokens.flatMap((token) => [
            {
                address: token.address as `0x${string}`,
                abi: erc20Abi,
                functionName: "balanceOf" as const,
                args: [address as `0x${string}`],
            },
            {
                address: token.address as `0x${string}`,
                abi: erc20Abi,
                functionName: "decimals" as const,
            },
        ]),
        query: { enabled: !!address && tokens.length > 0 },
    });

    const fetchBalances = useCallback(async () => {
        await Promise.all([refetchNative(), refetchTokens()]);
    }, [refetchNative, refetchTokens]);

    const nativeBalance = nativeBalanceData
        ? parseFloat(formatUnits(nativeBalanceData.value, nativeBalanceData.decimals))
        : null;

    const tokenBalances: TokenBalance[] = tokens.map((token, i) => {
        const raw = erc20Data?.[i * 2]?.result;
        const onChainDecimals = erc20Data?.[i * 2 + 1]?.result;
        // The backend's decimals when it sends them, else the token contract's
        const decimals = token.decimals ?? (typeof onChainDecimals === "number" ? onChainDecimals : undefined);
        return {
            symbol: token.symbol,
            contractAddress: token.address!,
            balance:
                typeof raw === "bigint" && decimals !== undefined
                    ? parseFloat(formatUnits(raw, decimals))
                    : null,
            logoUrl: token.logoUrl,
        };
    });

    return {
        address,
        isConnected,
        nativeBalance,
        tokenBalances,
        fetchBalances,
    };
}
