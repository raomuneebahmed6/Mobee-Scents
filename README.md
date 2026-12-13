# Mobee Scents — React + PHP

React (Vite) storefront with a PHP API. Deployable to Hostinger shared hosting.

- `frontend/` React app. `backend/api` PHP endpoints. `backend/data` JSON catalogue and orders.
- `./build.sh` builds `deploy/public_html`. Upload its contents to Hostinger `public_html`.
- Local dev: `php -S localhost:8000 -t deploy/public_html`, or `cd frontend && npm run dev`.

The original static site remains on `main`.
