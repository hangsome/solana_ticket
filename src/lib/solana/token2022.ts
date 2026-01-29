import {
  ExtensionType,
  TOKEN_2022_PROGRAM_ID,
  createInitializeMintInstruction,
  createInitializeNonTransferableMintInstruction,
  getAssociatedTokenAddressSync,
  getMintLen,
  getAccount,
  createAssociatedTokenAccountInstruction,
  mintTo,
} from "@solana/spl-token";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";

export async function createNonTransferableMint(
  connection: Connection,
  payer: Keypair,
  mintAuthority: PublicKey,
) {
  const mint = Keypair.generate();
  const mintLen = getMintLen([ExtensionType.NonTransferable]);
  const lamports = await connection.getMinimumBalanceForRentExemption(mintLen);

  const tx = new Transaction().add(
    SystemProgram.createAccount({
      fromPubkey: payer.publicKey,
      newAccountPubkey: mint.publicKey,
      lamports,
      space: mintLen,
      programId: TOKEN_2022_PROGRAM_ID,
    }),
    createInitializeNonTransferableMintInstruction(
      mint.publicKey,
      TOKEN_2022_PROGRAM_ID,
    ),
    createInitializeMintInstruction(
      mint.publicKey,
      0,
      mintAuthority,
      null,
      TOKEN_2022_PROGRAM_ID,
    ),
  );

  await sendAndConfirmTransaction(connection, tx, [payer, mint]);
  return mint.publicKey;
}

export async function getOrCreateAta(
  connection: Connection,
  payer: Keypair,
  owner: PublicKey,
  mint: PublicKey,
) {
  const ata = getAssociatedTokenAddressSync(
    mint,
    owner,
    false,
    TOKEN_2022_PROGRAM_ID,
  );

  try {
    await getAccount(connection, ata, undefined, TOKEN_2022_PROGRAM_ID);
    return ata;
  } catch {
    const tx = new Transaction().add(
      createAssociatedTokenAccountInstruction(
        payer.publicKey,
        ata,
        owner,
        mint,
        TOKEN_2022_PROGRAM_ID,
      ),
    );
    await sendAndConfirmTransaction(connection, tx, [payer]);
    return ata;
  }
}

export async function mintPass(
  connection: Connection,
  payer: Keypair,
  mint: PublicKey,
  destination: PublicKey,
) {
  await mintTo(
    connection,
    payer,
    mint,
    destination,
    payer,
    1,
    [],
    undefined,
    TOKEN_2022_PROGRAM_ID,
  );
}
