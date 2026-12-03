param(
    [string]$ApiBase = "http://localhost:5000/api",
    [switch]$Reset
)

if ($Reset) {
    Invoke-RestMethod -Method Post -Uri "$ApiBase/simulate/reset" | ConvertTo-Json -Depth 4
    exit 0
}

$endpoints = @(
    "simulate/database-failure",
    "simulate/payment-timeout",
    "simulate/payment-verification-failure",
    "simulate/checkout-failure",
    "simulate/high-cpu",
    "simulate/high-latency",
    "simulate/missing-image",
    "simulate/api-exception"
)

foreach ($ep in $endpoints) {
    Write-Host "Triggering $ep..." -ForegroundColor Yellow
    Invoke-RestMethod -Method Post -Uri "$ApiBase/$ep" | ConvertTo-Json -Depth 3
}

