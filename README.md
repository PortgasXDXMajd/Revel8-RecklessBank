# Fast Reckless Bank

A small full-stack banking app.

- **Backend** — Spring Boot (Java 17), REST API on port **8080**
- **Frontend** — React + Vite + Redux Toolkit + Tailwind, served by nginx on port **3000**

Both services are containerized and orchestrated with Docker Compose.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with the Compose plugin (`docker compose`)

## Run

From the project root:

```bash
./run.sh
```

This runs `docker compose up --build -d`, which builds and starts both
containers in the background.

Once it's up:

- Frontend: <http://localhost:3000>
- Backend API: <http://localhost:8080/api/accounts>
- API docs (Swagger UI): <http://localhost:8080/swagger-ui.html>

## Useful commands

```bash
docker compose logs -f      # follow logs
docker compose ps           # list running services
docker compose down         # stop and remove containers
```
