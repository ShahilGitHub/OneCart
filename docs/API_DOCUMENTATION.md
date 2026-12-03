# OneCart REST API Documentation

Base URL (Local): `http://localhost:5000/api` (also mounted at `/`)

## 1. Authentication
- `POST /register` — Body: `{ name, email, password }` → Returns `{ user, token }`
- `POST /login` — Body: `{ email, password }` → Returns `{ user, token }`
- `POST /forgot-password` — Body: `{ email }` → Returns `{ sent: true, message }`

## 2. Products
- `GET /products` — Returns `{ products }`
- `GET /products/:id` — Returns `{ product }`

## 3. Shopping Cart
- `GET /cart` — Returns `{ items }`
- `POST /cart` — Body: `{ productId, quantity }` → Adds item to cart
- `PUT /cart` — Body: `{ productId, quantity }` → Updates quantity
- `DELETE /cart` — Body/Query: `{ productId }` → Removes item or clears cart

## 4. Orders
- `POST /orders` — Body: `{ items, totalAmount, currency, shippingAddress, billingAddress, paymentMethod }` → Returns `{ order }`
- `GET /orders` — Returns `{ orders }`

## 5. Payments (Razorpay Test Mode)
- `POST /payments/create-order` — Body: `{ orderId, amount, currency }` → Creates Razorpay order & saves `CREATED` payment
- `POST /payments/verify` — Body: `{ orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }` → Verifies HMAC-SHA256 signature, saves `VERIFIED` payment, and updates order status to `PAID`
- `GET /payments` — Returns `{ payments }`

## 6. PROOFLOOP Support Integration
- `POST /support/report-issue` — Body:
  ```json
  {
    "orderId": "ord-demo-1001",
    "userId": "22222222-2222-2222-2222-222222222222",
    "issueType": "PAYMENT_ISSUE",
    "description": "Razorpay verification timed out",
    "screenshotUrl": "https://s3.amazonaws.com/onecart-media-assets/screenshots/err.png",
    "videoUrl": "https://s3.amazonaws.com/onecart-media-assets/videos/repro.mp4"
  }
  ```
  Generates a `supportReferenceId` (`PRF-YYYY-XXXXX`), persists to `SupportReferences`, forwards metadata to `PROOFLOOP_API_URL`, and returns `{ supportReferenceId, trackingNumber, status, issue }`.
- `GET /support/issues` — Returns `{ issues }`

## 7. Health & CloudWatch Monitoring
- `GET /health` — Returns service, database, CPU, latency, and active fault status (`200` or `503`)
- `GET /monitoring/metrics` — Returns `CheckoutFailureCount`, `PaymentFailureCount`, `ApiErrorCount`, `ResponseTime`
- `GET /monitoring/logs` — Returns structured JSON logs (`service`, `module`, `severity`, `message`, `requestId`, `timestamp`)

## 8. Failure Simulation Endpoints
- `POST /simulate/database-failure`
- `POST /simulate/payment-timeout`
- `POST /simulate/payment-verification-failure`
- `POST /simulate/checkout-failure`
- `POST /simulate/high-cpu`
- `POST /simulate/high-latency`
- `POST /simulate/missing-image`
- `POST /simulate/api-exception`
- `POST /simulate/reset`
