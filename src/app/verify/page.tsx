"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { QrCode } from "@/components/qr";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export default function VerifyPage() {
  const [owner, setOwner] = useState("");

  const actionUrl = useMemo(() => {
    if (!owner) return `${baseUrl}/api/actions/verify`;
    return `${baseUrl}/api/actions/verify?owner=${encodeURIComponent(owner)}`;
  }, [owner]);

  const walletUrl = useMemo(() => `solana-action:${actionUrl}`, [actionUrl]);
  const dialUrl = useMemo(
    () => `https://dial.to/?action=solana-action:${encodeURIComponent(actionUrl)}`,
    [actionUrl]
  );

  const handleCopy = async () => {
    await navigator.clipboard.writeText(actionUrl);
  };

  return (
    <main className="container">
      <div className="topbar">
        <Link href="/">← 返回首页</Link>
        <span className="muted">验票入口</span>
      </div>

      <div className="header">
        <div>
          <span className="badge">验票</span>
          <h1>入口核销</h1>
        </div>
        <p className="muted">只有白名单管理员钱包可以签名验票。</p>
      </div>

      <div className="grid">
        <div className="card panel">
          <label htmlFor="owner">持票人钱包地址</label>
          <input
            id="owner"
            placeholder="粘贴观众钱包地址"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
          />
          <p className="muted section">该地址会与链上 Token-2022 持有情况核对。</p>
        </div>

        <div className="card panel qr-block">
          <QrCode value={actionUrl} size={220} />
          <div className="muted">验票 Action URL</div>
          <code>{actionUrl}</code>
          <div className="action-row">
            <a className="action-link secondary" href={walletUrl}>
              在钱包打开
            </a>
            <button className="action-button ghost" type="button" onClick={handleCopy}>
              复制链接
            </button>
            <a className="action-link" href={dialUrl} target="_blank" rel="noreferrer">
              打开调试页
            </a>
          </div>
          <p className="muted">
            如果浏览器显示 JSON，请用 Solana Actions 钱包或调试页继续。
          </p>
        </div>
      </div>
    </main>
  );
}
