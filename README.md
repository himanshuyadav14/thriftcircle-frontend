# ThriftCircle Frontend

React + Vite marketplace UI for second-hand clothing. Backend: `http://localhost:5001/api`.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Env

- `VITE_API_URL` — REST API base (default `http://localhost:5001/api`)
- `VITE_SOCKET_URL` — Socket.io server (default `http://localhost:5001`)
- `VITE_RAZORPAY_KEY_ID` — Razorpay key for checkout / boost

## Stack

Vite, React 19, React Router, Redux Toolkit, Axios, Tailwind CSS, Socket.io client.

Adjust inferred REST paths in `src/api/*.api.js` if your backend differs.
