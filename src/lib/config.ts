export const config = {
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",
  rpcUrl: process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com",
  payerKeypairPath: process.env.PAYER_KEYPAIR_PATH ?? "",
  adminAllowlist: (process.env.ADMIN_ALLOWLIST ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  eventName: process.env.EVENT_NAME ?? "Demo Event",
} as const;
