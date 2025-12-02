import type { Network } from '@aptos-labs/wallet-adapter-react'

export const NETWORK: Network = (process.env.NEXT_PUBLIC_APP_NETWORK as Network) ?? 'testnet'
export const MODULE_ADDRESS = process.env.NEXT_PUBLIC_MODULE_ADDRESS
export const APTOS_API_KEY = process.env.NEXT_PUBLIC_APTOS_API_KEY

export const APT_USD_AGGREGATOR = '0xff75f54a95f6099e5b18a3fdd4801b723b92d657f9640df4b198fb27fa5de89e'
