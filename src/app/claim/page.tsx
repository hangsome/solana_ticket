"use client";

import Link from "next/link";
import { QrCode } from "@/components/qr";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
const actionUrl = `${baseUrl}/api/actions/claim`;
const walletUrl = `solana-action:${actionUrl}`;
const dialUrl = `https://dial.to/?action=solana-action:${encodeURIComponent(actionUrl)}`;

export default function ClaimPage() {
  const handleCopy = async () => {
    await navigator.clipboard.writeText(actionUrl);
  };

  return (
    <main className="container">
      <div className="topbar">
        <Link href="/">← 返回首页</Link>
        <span className="muted">领票入口</span>
      </div>

      <div className="header">
        <div>
          <span className="badge">领取</span>
          <h1>铸造通行证</h1>
        </div>
        <p className="muted">请用支持 Solana Actions 的钱包扫码。</p>
      </div>

      <div className="grid">
        <div className="card panel qr-block">
          <QrCode value={actionUrl} size={220} />
          <div className="muted">Action URL</div>
          <code>{actionUrl}</code>
          <div className="action-row">
            <a className="action-link" href={walletUrl}>
              在钱包打开
            </a>
            <button className="action-button ghost" type="button" onClick={handleCopy}>
              复制链接
            </button>
            <a className="action-link secondary" href={dialUrl} target="_blank" rel="noreferrer">
              打开调试页
            </a>
          </div>
          <p className="muted">
            如果浏览器显示 JSON，请使用 Solana Actions 钱包或通过调试页打开。
          </p>
        </div>

        <div className="card panel">
          <h2>流程说明</h2>
          <p className="muted">
            钱包会签名一笔交易，将 Token-2022 非转让通行证铸造到你的地址。
          </p>
          <div className="stats">
            <div className="stat">
              <strong>1 次扫码</strong>
              <span className="muted">触发 Action</span>
            </div>
            <div className="stat">
              <strong>1 笔交易</strong>
              <span className="muted">铸造通行证</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
