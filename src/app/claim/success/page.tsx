export default function ClaimSuccessPage() {
  return (
    <main className="container">
      <div className="header">
        <div>
          <span className="badge">Success</span>
          <h1>Pass minted</h1>
        </div>
        <p className="muted">
          Keep this screen open if you need to show the mint transaction.
        </p>
      </div>

      <div className="card">
        <h2>Next steps</h2>
        <p className="muted">Proceed to the venue and verify at the entrance.</p>
      </div>
    </main>
  );
}
