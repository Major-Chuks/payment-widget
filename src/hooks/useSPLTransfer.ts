import { useCallback, useState, useEffect, useMemo } from "react";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAppKitConnection } from "@reown/appkit-adapter-solana/react";
import { PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
    getAssociatedTokenAddress,
    getAccount,
    getMint,
    TokenAccountNotFoundError,
} from "@solana/spl-token";
import type { TokenConfig } from "@/constants/tokens";

export interface TokenBalance {
    symbol: string;
    mint: string;
    balance: number;
    logoUrl?: string;
}

/** The payer's SOL and token balances on Solana. Payments are sent by useExecutePayment. */
export function useSPLTransfer(tokens: TokenConfig[]) {
    const { address, isConnected } = useAppKitAccount();
    const { connection } = useAppKitConnection();

    const [solBalance, setSolBalance] = useState<number | null>(null);
    const [tokenBalances, setTokenBalances] = useState<TokenBalance[]>([]);

    // FIX 2: Stringify the tokens array to create a stable dependency.
    // This stops React from thinking the array changed just because the parent re-rendered.
    const tokensJson = useMemo(() => JSON.stringify(tokens), [tokens]);

    const fetchBalances = useCallback(async () => {
        const currentTokens = JSON.parse(tokensJson) as TokenConfig[];
        if (!address || !connection || !currentTokens.length) return;

        let pubkey: PublicKey;

        // FIX 1: Catch the EVM address bleed-over. 
        // If it's an 0x address, new PublicKey() will fail. We just exit silently until the Solana address loads.
        try {
            pubkey = new PublicKey(address);
        } catch (e) {
            return;
        }

        const lamports = await connection.getBalance(pubkey);
        setSolBalance(lamports / LAMPORTS_PER_SOL);

        const results = await Promise.allSettled(
            currentTokens.map(async (token) => {
                const mint = new PublicKey(token.mint!);
                const ata = await getAssociatedTokenAddress(mint, pubkey);
                try {
                    const account = await getAccount(connection, ata);
                    // The backend's decimals when it sends them, else the token mint's
                    const decimals = token.decimals ?? (await getMint(connection, mint)).decimals;
                    return {
                        symbol: token.symbol,
                        mint: token.mint,
                        balance: Number(account.amount) / 10 ** decimals,
                        logoUrl: token.logoUrl,
                    } as TokenBalance;
                } catch (e) {
                    if (e instanceof TokenAccountNotFoundError) {
                        return {
                            symbol: token.symbol,
                            mint: token.mint,
                            balance: 0,
                            logoUrl: token.logoUrl,
                        } as TokenBalance;
                    }
                    throw e;
                }
            })
        );

        setTokenBalances(
            results
                .filter((r): r is PromiseFulfilledResult<TokenBalance> => r.status === "fulfilled")
                .map((r) => r.value)
        );
    }, [address, connection, tokensJson]);

    // Trigger fetch only when our stable dependencies change
    useEffect(() => {
        if (isConnected && address) {
            fetchBalances();
        }
    }, [fetchBalances, isConnected, address]);

    return {
        address,
        isConnected,
        solBalance,
        tokenBalances,
        fetchBalances,
    };
}