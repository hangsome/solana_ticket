import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function StatsPage() {
  const event = await prisma.event.findFirst();
  if (!event) {
    return (
      <main className="container">
        <div className="topbar">
          <Link href="/">← 返回首页</Link>
          <span className="muted">统计</span>
        </div>
        <div className="header">
          <div>
            <span className="badge">统计</span>
            <h1>活动统计</h1>
          </div>
        </div>
        <div className="card panel">暂无活动数据。</div>
      </main>
    );
  }

  const [issued, redeemed, total] = await Promise.all([
    prisma.ticket.count({ where: { eventId: event.id, status: "ISSUED" } }),
    prisma.ticket.count({ where: { eventId: event.id, status: "REDEEMED" } }),
    prisma.ticket.count({ where: { eventId: event.id } }),
  ]);

  return (
    <main className="container">
      <div className="topbar">
        <Link href="/">← 返回首页</Link>
        <span className="muted">统计</span>
      </div>
      <div className="header">
        <div>
          <span className="badge">统计</span>
          <h1>{event.name}</h1>
        </div>
        <p className="muted">实时同步 Devnet MVP 数据。</p>
      </div>

      <div className="stats">
        <div className="stat">
          <strong>{total}</strong>
          <span className="muted">总发放</span>
        </div>
        <div className="stat">
          <strong>{redeemed}</strong>
          <span className="muted">已核销</span>
        </div>
        <div className="stat">
          <strong>{Math.max(total - redeemed, 0)}</strong>
          <span className="muted">未核销</span>
        </div>
      </div>
    </main>
  );
}
