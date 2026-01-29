# Solana Pass MVP

MVP for issuing and verifying non-transferable Token-2022 passes using Solana Actions/Blinks on devnet (MetaMask Flask).

## Requirements
- Node.js 20+ (current: Node 24)
- MetaMask Flask with Solana account enabled
- A devnet payer keypair (JSON array)

## Setup
1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set:
- `SOLANA_RPC_URL`
- `PAYER_KEYPAIR_PATH`
- `ADMIN_ALLOWLIST` (comma-separated verifier wallets)
- `NEXT_PUBLIC_BASE_URL`

3. Prepare the database:

```bash
npx prisma migrate dev
npm run seed
```

## Run
```bash
npm run dev
```

Open http://localhost:3000

## Actions Endpoints
- Claim: `GET/POST /api/actions/claim`
- Verify: `GET/POST /api/actions/verify?owner=<wallet>`

The POST response returns a base64 transaction. Wallets sign and submit it.

## dial.to Links (placeholder)
If you want a Blink-friendly link, use the dial.to wrapper:

```
https://dial.to/?action=solana-action:<ACTION_URL>
```

Example:
```
https://dial.to/?action=solana-action:https://your-host/api/actions/claim
```

## Pages
- `/claim` – QR for claim action
- `/verify` – input attendee wallet + QR for verify action
- `/stats` – issued/redeemed counts

## Demo Script
```powershell
./scripts/demo.ps1
```

## Notes
- devnet requires MetaMask Flask (standard MetaMask supports mainnet only).
- Verify requires allowlisted verifier wallets.
- Token-2022 mint is created on first claim and stored on the event.

## Upgrade Path
For large scale issuance, migrate to Account Compression / cNFT.
