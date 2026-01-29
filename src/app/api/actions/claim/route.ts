import { NextRequest, NextResponse } from "next/server";
import { PublicKey, Transaction } from "@solana/web3.js";
import {
  TOKEN_2022_PROGRAM_ID,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getAssociatedTokenAddressSync,
  getAccount,
} from "@solana/spl-token";
import { config } from "@/lib/config";
import { prisma } from "@/lib/db";
import { connection } from "@/lib/solana/connection";
import { loadPayerKeypair } from "@/lib/solana/keypair";
import { createNonTransferableMint } from "@/lib/solana/token2022";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET() {
  return NextResponse.json(
    {
      type: "action",
      icon: `${config.baseUrl}/next.svg`,
      title: "Claim Pass",
      description: "Mint a non-transferable event pass",
      label: "Claim",
      links: {
        actions: [
          {
            label: "Claim",
            href: `${config.baseUrl}/api/actions/claim`,
          },
        ],
      },
    },
    { headers: corsHeaders }
  );
}

export async function POST(req: NextRequest) {
  try {
    let body: Record<string, unknown> = {};
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }

    const account =
      (body?.account as string | undefined) ??
      req.nextUrl.searchParams.get("account") ??
      "";
    if (!account) {
      return NextResponse.json(
        { error: "Missing account" },
        { status: 400, headers: corsHeaders }
      );
    }

    let owner: PublicKey;
    try {
      owner = new PublicKey(account);
    } catch {
      return NextResponse.json(
        { error: "Invalid account" },
        { status: 400, headers: corsHeaders }
      );
    }
    const payer = loadPayerKeypair();

    let event = await prisma.event.findFirst();
    if (!event) {
      event = await prisma.event.create({ data: { name: config.eventName } });
    }

    let mintAddress = event.mintAddress;
    if (!mintAddress) {
      const mintPubkey = await createNonTransferableMint(
        connection,
        payer,
        payer.publicKey
      );
      mintAddress = mintPubkey.toBase58();
      event = await prisma.event.update({
        where: { id: event.id },
        data: { mintAddress },
      });
    }

    const mint = new PublicKey(mintAddress);
    const ata = getAssociatedTokenAddressSync(
      mint,
      owner,
      false,
      TOKEN_2022_PROGRAM_ID
    );

    let needsAta = false;
    try {
      await getAccount(connection, ata, undefined, TOKEN_2022_PROGRAM_ID);
    } catch {
      needsAta = true;
    }

    const latestBlockhash = await connection.getLatestBlockhash("confirmed");
    const tx = new Transaction({
      feePayer: owner,
      recentBlockhash: latestBlockhash.blockhash,
    });

    if (needsAta) {
      tx.add(
        createAssociatedTokenAccountInstruction(
          owner,
          ata,
          owner,
          mint,
          TOKEN_2022_PROGRAM_ID
        )
      );
    }

    tx.add(
      createMintToInstruction(
        mint,
        ata,
        payer.publicKey,
        1,
        [],
        TOKEN_2022_PROGRAM_ID
      )
    );

    tx.partialSign(payer);

    await prisma.ticket.upsert({
      where: { eventId_owner: { eventId: event.id, owner: owner.toBase58() } },
      update: { mintAddress: mint.toBase58() },
      create: {
        eventId: event.id,
        owner: owner.toBase58(),
        mintAddress: mint.toBase58(),
        status: "ISSUED",
      },
    });

    const serialized = tx.serialize({ requireAllSignatures: false });

    return NextResponse.json(
      {
        transaction: serialized.toString("base64"),
        message: "Sign to claim your pass",
      },
      { headers: corsHeaders }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to build claim transaction" },
      { status: 500, headers: corsHeaders }
    );
  }
}
