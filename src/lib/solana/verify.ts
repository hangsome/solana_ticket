import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { Connection, PublicKey } from "@solana/web3.js";

export async function hasToken(
  connection: Connection,
  owner: PublicKey,
  mint: PublicKey,
) {
  const accounts = await connection.getTokenAccountsByOwner(
    owner,
    { mint, programId: TOKEN_2022_PROGRAM_ID },
    "confirmed",
  );
  return accounts.value.length > 0;
}

export async function verifyPass(
  connection: Connection,
  owner: PublicKey,
  mint: PublicKey,
) {
  return hasToken(connection, owner, mint);
}
