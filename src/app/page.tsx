import Link from "next/link";

export default function Home() {
  return (
    <main className="container">
      <div className="header">
        <div>
          <span className="badge">SOLANA 通行证 MVP</span>
          <h1>领取 · 验票 · 追踪</h1>
        </div>
        <p className="muted">
          Devnet + MetaMask Flask 的非转让通行证流程。
        </p>
      </div>

      <section className="hero">
        <div className="card panel panel-glow hero-copy">
          <h2>一次扫码，铸造通行证。</h2>
          <p className="muted">
            用 Solana Actions、Token-2022 非转让通行证和实时核验台，快速搭建
            2 天 MVP。
          </p>
          <div className="hero-actions">
            <Link className="action-link" href="/claim">
              开始领票
            </Link>
            <Link className="action-link ghost" href="/verify">
              入口验票
            </Link>
          </div>
        </div>

        <div className="card panel">
          <h2>实时信号</h2>
          <p className="muted">
            领取、验票、核销的每一步，都记录在链上签名轨迹中。
          </p>
          <div className="stats">
            <div className="stat">
              <strong>DEVNET</strong>
              <span className="muted">网络</span>
            </div>
            <div className="stat">
              <strong>TOKEN-2022</strong>
              <span className="muted">非转让</span>
            </div>
            <div className="stat">
              <strong>ALLOWLIST</strong>
              <span className="muted">管理员验票</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid">
        <div className="card panel">
          <h2>领取通行证</h2>
          <p className="muted">生成领票 Action 与二维码。</p>
          <Link className="action-link" href="/claim">
            进入领票
          </Link>
        </div>

        <div className="card panel">
          <h2>入口验票</h2>
          <p className="muted">仅白名单管理员可验票并核销。</p>
          <Link className="action-link secondary" href="/verify">
            进入验票
          </Link>
        </div>

        <div className="card panel">
          <h2>数据看板</h2>
          <p className="muted">查看已发放 / 已核销 / 未核销。</p>
          <Link className="action-link" href="/stats">
            查看统计
          </Link>
        </div>
      </div>

      <section className="hero">
        <div className="card panel">
          <h2>环境配置清单</h2>
          <p className="muted">以下变量必须配置后才能完整跑通流程。</p>
          <ul className="config-list">
            <li>NEXT_PUBLIC_BASE_URL</li>
            <li>SOLANA_RPC_URL</li>
            <li>PAYER_KEYPAIR_PATH</li>
            <li>ADMIN_ALLOWLIST</li>
            <li>DATABASE_URL</li>
          </ul>
        </div>
        <div className="card panel">
          <h2>快速提示</h2>
          <p className="muted">
            Actions 必须用支持 solana-action: 的钱包打开。浏览器直接点击可能无响应，
            可用调试页或手机钱包扫码。
          </p>
        </div>
      </section>

      <footer>需要查看配置？我可以提供命令直接输出当前环境。</footer>
    </main>
  );
}
