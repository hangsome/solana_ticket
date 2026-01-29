import fs from "fs";
import path from "path";
import { Keypair } from "@solana/web3.js";
import { config } from "../config";

export function loadPayerKeypair(): Keypair {
  if (!config.payerKeypairPath) {
    throw new Error("PAYER_KEYPAIR_PATH is not set");
  }

  const resolvedPath = path.isAbsolute(config.payerKeypairPath)
    ? config.payerKeypairPath
    : path.join(process.cwd(), config.payerKeypairPath);

  const secret = JSON.parse(fs.readFileSync(resolvedPath, "utf8"));
  return Keypair.fromSecretKey(Uint8Array.from(secret));
}
