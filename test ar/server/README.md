# Kingswood Server (Express)

Simple Express backend scaffold for local development.

Getting started (PowerShell on Windows):

Note: this project uses ES modules. Use Node.js v16+ (v18+ recommended).

1. Open PowerShell in the `web/server` folder:

```powershell
Set-Location -Path "c:\Users\Yabetse\Desktop\kingswood Website\web\server"
```

2. Install dependencies:

```powershell
npm install
```

3. Copy `.env.example` to `.env` and edit if you want a custom port:

```powershell
copy .env.example .env
# then edit .env if desired
```

4. Run the server in development mode (auto-restarts with changes):

```powershell
npm run dev
```

5. Server endpoints:

- `GET /api/health` — health check
- `GET /api/items` — list items (in-memory)
- `POST /api/items` — create item { name, description }
- `GET /api/items/:id` — get item by id
- `PUT /api/items/:id` — update item
- `DELETE /api/items/:id` — delete item

Notes:
- This is an in-memory demo store (no DB). For production, plug in a real database.
- The server serves static files from the `web/public` directory if present.
