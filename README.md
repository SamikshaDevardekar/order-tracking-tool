# OMS Frontend (React + TypeScript + Tailwind CSS)

A lightweight dashboard for managing customer orders (`order-service` on `:8080`) and watching live Kafka notifications consumed by `notification-service` (`:8081`).

## Features
- Create orders with live total calculation and backend validation errors.
- Filter orders by status (`ALL`, `CREATED`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`).
- Transition order status (`Confirm`, `Ship`, `Deliver`, `Cancel`) following backend rules.
- Watch live Kafka notifications auto-refresh every 2.5 seconds with **topic**, **partition**, **offset**, and **message key** badges.
- Filter notifications per order and clear the feed.

## Tech Stack
- React 19, TypeScript, Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite`)
- `lucide-react` icons

## How It Connects (No CORS Setup Needed)
`vite.config.ts` proxies requests during local development:
- `/api/v1/orders` → `http://localhost:8080`
- `/api/v1/notifications` → `http://localhost:8081`

## Setup & Run
1. Make sure Docker Compose (`oms-postgres`, `oms-kafka`), `order-service` (`:8080`), and `notification-service` (`:8081`) are running.
2. Install dependencies and start the dev server:

```powershell
cd C:\Users\Samiksha\Documents\ProjectUsingKafka\oms-frontend
npm install
npm run dev
```

3. Open **http://localhost:5173** in your browser.
