# Abhayantra

Abhayantra is a women safety application designed to provide immediate help in emergency situations.  
The app focuses on fast SOS communication, automatic evidence capture, and location sharing with trusted contacts and authorities.

## Objective

The goal of Abhayantra is to reduce response time during unsafe situations by automating emergency actions from a single trigger.

## Core Features

- **One-tap SOS alert** to send emergency notifications instantly
- **Pre-set emergency contacts** (family, friends, guardians)
- **Authority alerts** to notify services such as police and women helpline numbers
- **Automatic location sharing** with live or recent location details
- **Automatic video recording** at the time of SOS activation
- **Evidence sharing** (location + captured media) with emergency recipients

## Emergency Flow

1. User triggers SOS.
2. App immediately sends alert messages to saved emergency numbers.
3. Location details are attached and shared.
4. Video recording starts automatically.
5. Alerts and available evidence are forwarded to women safety helpline and relevant authorities.

## Tech Stack

- React
- Vite
- JavaScript

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

```bash
npm install
```

### Run in Development

```bash
npm run dev
```

## Backend Connection

Frontend calls backend APIs on:

- `/api/auth/register`
- `/api/auth/login`
- `/api/admin/users`
- `/api/health`

### Local Development (recommended)

- Keep `VITE_API_BASE_URL` empty so Vite proxy is used.
- Proxy target defaults to `http://localhost:8080`.
- If needed, copy `.env.example` to `.env` and change `VITE_PROXY_TARGET`.

### Direct Backend URL (without proxy)

Set `VITE_API_BASE_URL` in `.env`:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

Backend CORS allows `http://localhost:5173` by default. For additional frontend origins, update backend property:

```properties
app.cors.allowed-origins=http://localhost:5173,https://your-frontend-domain.com
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Notes

- Emergency and helpline integrations should be configured with real endpoints/services before production use.
- Ensure permissions for location, camera, and notifications are enabled and handled securely.
- Follow local legal and privacy guidelines for media capture and data sharing.
