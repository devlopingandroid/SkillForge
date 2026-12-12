# SkillForge custom API

FastAPI owns signup, password hashing, login, sessions and protected profile access. SQLAlchemy supports PostgreSQL. Supabase is not a dependency.

Install and run from this directory with Python 3.12

    python -m pip install -r requirements.txt
    python -m uvicorn app:app --host 127.0.0.1 --port 8000
    python -m pytest -q

Without DATABASE_URL the development server uses accounts.db SQLite. This enables local authentication without external accounts. PostgreSQL is the intended deployment database.

For PostgreSQL start Docker Desktop, set POSTGRES_PASSWORD in your shell and run docker compose up -d. Set DATABASE_URL to postgresql+psycopg://skillforge:<URL-encoded-password>@localhost:5432/skillforge before launching the server. Never commit this value. PostgreSQL has not been run on this machine because Docker Engine was unavailable.

The initial schema uses SQLAlchemy create_all. Use Alembic reviewed migrations before changing deployed tables. This is a local auth milestone, not a production deployment.

Session cookies are HttpOnly, SameSite=Lax and last seven days. Only hashed session tokens are stored. Native clients use opaque bearer tokens saved with Expo SecureStore. Logout revokes the active session. Password hashes use Argon2. CORS and write-origin checks use ALLOWED_ORIGINS. Production requires HTTPS and COOKIE_SECURE=true. Rate limits are process-local, 20 account attempts per IP per minute.

GET /health checks database reachability. POST /auth/signup, POST /auth/login and POST /auth/logout manage accounts. GET /auth/me and PATCH /auth/me require a session. Password recovery returns 503 until email delivery is implemented. Email verification and reset delivery are not implemented. Do not expose this local server publicly before adding distributed quotas, email delivery, migrations and deployment configuration.

App web defaults to http://127.0.0.1:8000. Android emulator defaults to http://10.0.2.2:8000. For a physical phone use EXPO_PUBLIC_API_URL with a reachable LAN address and bind the server appropriately. Never put database credentials in EXPO_PUBLIC variables.

Account login currently does not sync or reassign the device learning database. Treat it as shared device data until per-account ownership and migration are implemented. Cloudflare/Gemini Worker is an independent earlier draft and not involved in authentication.

