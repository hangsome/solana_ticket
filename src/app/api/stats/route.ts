import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const event = await prisma.event.findFirst();
  if (!event) {
    return NextResponse.json({ issued: 0, redeemed: 0, unredeemed: 0 });
  }

  const [issued, redeemed, total] = await Promise.all([
    prisma.ticket.count({ where: { eventId: event.id, status: "ISSUED" } }),
    prisma.ticket.count({ where: { eventId: event.id, status: "REDEEMED" } }),
    prisma.ticket.count({ where: { eventId: event.id } }),
  ]);

  return NextResponse.json({
    issued,
    redeemed,
    unredeemed: Math.max(total - redeemed, 0),
  });
}
