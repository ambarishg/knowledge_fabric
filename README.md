# Knowledge Fabric UI

Frontend for an industrial copilot experience built with React, Vite, and Chakra UI. The current routed application exposes a single chat workflow at `/chat` that sends user questions to a local backend and renders text, JSON, or tabular responses.

## Stack

- React 18
- Vite 6
- Chakra UI
- React Router
- UUID-based session token bootstrap via `sessionStorage`

## What the App Does

- Redirects `/` to `/chat`
- Renders a fixed sidebar, branded header, and a chat workspace
- Creates per-session UUID values in browser `sessionStorage`
- Sends chat prompts to a local backend endpoint
- Shows backend responses as:
  - plain text
  - formatted JSON
  - tables with CSV export
- Lets users download the visible chat history as a text file

## Current Route Map

- `/chat`: main maintenance copilot UI

The repository also contains `EAMChat.jsx` and `MeasurementsChat.jsx`, which target separate backend endpoints, but they are not currently wired into the router or sidebar navigation.

## Project Structure

```text
.
|-- public/
|-- src/
|   |-- components/
|   |   |-- Chat.jsx
|   |   |-- EAMChat.jsx
|   |   |-- Header.jsx
|   |   |-- Layout.jsx
|   |   |-- MeasurementsChat.jsx
|   |   |-- Sidebar.jsx
|   |   `-- UniqueIdComponent.jsx
|   |-- theme/
|   |   `-- index.js
|   |-- App.jsx
|   `-- main.jsx
|-- index.html
|-- package.json
`-- vite.config.js
```

## Prerequisites

- Node.js 18+ recommended
- npm
- A backend service running locally on `http://127.0.0.1:8000`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open the app in your browser. Vite will print the local URL, typically:

```text
http://localhost:5173
```

## Build for Production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Environment Variables

The repo currently includes:

```env
VITE_TITLE=Industrial Copilot
VITE_CHAT_API_URL=http://127.0.0.1:8000/run-graph
```

Important: the current implementation uses `VITE_TITLE` for the main chat heading, but the chat API URL is still hardcoded inside the components:

- `Chat.jsx` -> `http://127.0.0.1:8000/run-graph`
- `EAMChat.jsx` -> `http://127.0.0.1:8000/eam-run-graph`
- `MeasurementsChat.jsx` -> `http://127.0.0.1:8000/measurements-run-graph`

That means changing `VITE_CHAT_API_URL` alone does not currently redirect requests.

## Backend Contract

The active chat UI expects a `POST` request to:

```text
http://127.0.0.1:8000/run-graph
```

Request body:

```json
{
  "question": "What is the current maintenance status?"
}
```

Request headers:

```text
Content-Type: application/json
Authorization: Bearer <session-uuid>
```

The bearer token is generated in the browser and stored in `sessionStorage` as `uniqueId`.

Expected response shape:

```json
{
  "result": "...",
  "datasource": "optional source label"
}
```

`result` may be a string, object, or array of objects. Arrays are rendered as tables.

## Scripts

- `npm run dev`: start the Vite dev server
- `npm run host`: start Vite with `--host`
- `npm run build`: create a production build
- `npm run preview`: preview the production build

## Notes

- There is no lint script defined in `package.json` at the moment.
- The sidebar title is hardcoded as `Maintenance Copilot`, while the main chat heading uses `VITE_TITLE`.
- `UniqueIdComponent.jsx` initializes three separate session tokens: `uniqueId`, `uniqueId2`, and `uniqueId3`, to support the three chat component variants in the repo.
