# Smart Parking Pro — Frontend

React dashboard for managing parking slots, vehicles, bookings and payments.

## Features
- Dashboard and analytics interface
- Parking slot, vehicle and booking management pages
- Payment management page
- Login and password setup screens
- Toast notifications and QR-code libraries

## Technology stack
React 19, Vite, React Router, Axios, TanStack Query, Recharts.

## Local setup
1. Install a Node.js version compatible with Vite 8.
2. Start the [backend](https://github.com/dhanashriharkud/smart-parking-backend) on port 4821.
3. Install and run the frontend:

```bash
npm install
npm run dev
```

Open the URL printed by Vite. Check the frontend API configuration before using a different backend address.

## Commands
- `npm run build` — production build
- `npm run lint` — lint checks
- `npm run preview` — preview build

## Related repository
[Smart Parking Backend](https://github.com/dhanashriharkud/smart-parking-backend)

## Verification
Test login, dashboard, slots, vehicles, bookings and payments against a development database. Payment page availability does not imply a live payment gateway.
