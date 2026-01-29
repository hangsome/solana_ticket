param(
  [string]$BaseUrl = $env:NEXT_PUBLIC_BASE_URL
)

if (-not $BaseUrl) {
  $BaseUrl = "http://localhost:3000"
}

Write-Host "Seeding event..."
try {
  npm run seed | Out-Host
} catch {
  Write-Error "Seed failed: $_"
  exit 1
}

$claim = "$BaseUrl/api/actions/claim"
$verify = "$BaseUrl/api/actions/verify?owner=<WALLET_ADDRESS>"
$claimDial = "https://dial.to/?action=solana-action:$claim"
$verifyDial = "https://dial.to/?action=solana-action:$verify"

Write-Host "\nAction URLs:"
Write-Host "Claim:  $claim"
Write-Host "Verify: $verify"
Write-Host "\nDial.to (placeholder):"
Write-Host "Claim:  $claimDial"
Write-Host "Verify: $verifyDial"
Write-Host "\nNext: open /claim or /verify to scan QR codes."
