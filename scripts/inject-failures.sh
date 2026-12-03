#!/usr/bin/env bash
API_BASE="${API_BASE:-http://localhost:5000/api}"

for ep in \
  "simulate/database-failure" \
  "simulate/payment-timeout" \
  "simulate/payment-verification-failure" \
  "simulate/checkout-failure" \
  "simulate/high-cpu" \
  "simulate/high-latency" \
  "simulate/missing-image" \
  "simulate/api-exception"
do
  echo "Triggering $ep..."
  curl -s -X POST "$API_BASE/$ep"
  echo ""
done

