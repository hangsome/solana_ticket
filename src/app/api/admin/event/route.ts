import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { config } from "@/lib/config";

function isAllowed(wallet?: string | null) {
  if (!wallet) return false;
  if (config.adminAllowlist.length === 0) return false;
  return config.adminAllowlist.includes(wallet);
}

export async function GET() {
  const event = await prisma.event.findFirst();
  return NextResponse.json({ event });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const wallet =
    (req.headers.get("x-admin-wallet") || body?.wallet || body?.admin) ?? null;

  if (!isAllowed(wallet)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const name = (body?.name as string | undefined) ?? config.eventName;

  let event = await prisma.event.findFirst();
  if (!event) {
    event = await prisma.event.create({ data: { name } });
  } else if (event.name !== name) {
    event = await prisma.event.update({ where: { id: event.id }, data: { name } });
  }

  return NextResponse.json({ event });
}
