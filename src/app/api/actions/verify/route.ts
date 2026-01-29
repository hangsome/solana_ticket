import { NextRequest, NextResponse } from "next/server";
import { PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import { config } from "@/lib/config";
import { prisma } from "@/lib/db";
import { connection } from "@/lib/solana/connection";
import { verifyPass } from "@/lib/solana/verify";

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
      title: "Verify Pass",
      description: "Verify and redeem a pass",
      label: "Verify",
      links: {
        actions: [
          {
            label: "Verify",
            href: `${config.baseUrl}/api/actions/verify`,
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

    if (config.adminAllowlist.length === 0) {
      return NextResponse.json(
        { error: "Admin allowlist not configured" },
        { status: 403, headers: corsHeaders }
      );
    }

    let verifier: PublicKey;
    try {
      verifier = new PublicKey(account);
    } catch {
      return NextResponse.json(
        { error: "Invalid account" },
        { status: 400, headers: corsHeaders }
      );
    }
    if (!config.adminAllowlist.includes(verifier.toBase58())) {
      return NextResponse.json(
        { error: "Verifier not allowed" },
        { status: 403, headers: corsHeaders }
      );
    }

    const ownerParam =
      (body?.owner as string | undefined) ??
      req.nextUrl.searchParams.get("owner") ??
      "";
    if (!ownerParam) {
      return NextResponse.json(
        { error: "Missing owner wallet" },
        { status: 400, headers: corsHeaders }
      );
    }

    const event = await prisma.event.findFirst();
    if (!event?.mintAddress) {
      return NextResponse.json(
        { error: "Event mint not initialized" },
        { status: 400, headers: corsHeaders }
      );
    }

    const owner = new PublicKey(ownerParam);
    const mint = new PublicKey(event.mintAddress);

    const owns = await verifyPass(connection, owner, mint);
    if (!owns) {
      return NextResponse.json(
        { error: "Owner does not hold pass" },
        { status: 400, headers: corsHeaders }
      );
    }

    const existing = await prisma.ticket.findUnique({
      where: { eventId_owner: { eventId: event.id, owner: owner.toBase58() } },
    });

    if (existing?.status === "REDEEMED") {
      return NextResponse.json(
        { error: "Ticket already redeemed" },
        { status: 409, headers: corsHeaders }
      );
    }

    if (existing) {
      await prisma.ticket.update({
        where: { id: existing.id },
        data: {
          status: "REDEEMED",
          redeemedAt: new Date(),
          redeemedBy: verifier.toBase58(),
        },
      });
    } else {
      await prisma.ticket.create({
        data: {
          eventId: event.id,
          owner: owner.toBase58(),
          mintAddress: mint.toBase58(),
          status: "REDEEMED",
          redeemedAt: new Date(),
          redeemedBy: verifier.toBase58(),
        },
      });
    }

    const latestBlockhash = await connection.getLatestBlockhash("confirmed");
    const tx = new Transaction({
      feePayer: verifier,
      recentBlockhash: latestBlockhash.blockhash,
    }).add(
      SystemProgram.transfer({
        fromPubkey: verifier,
        toPubkey: verifier,
        lamports: 0,
      })
    );

    const serialized = tx.serialize({ requireAllSignatures: false });

    return NextResponse.json(
      {
        transaction: serialized.toString("base64"),
        message: "Sign to verify redemption",
      },
      { headers: corsHeaders }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to build verify transaction" },
      { status: 500, headers: corsHeaders }
    );
  }
}
