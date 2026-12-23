# Docker with Node and Flask

A small two-service application. The Node.js frontend renders pages with Express and EJS, and calls the Flask backend for a list of names.

## Project files

- `docker-compose.yaml` defines the frontend, backend, ports, mounts, and shared network.
- `Dockerfile-frontend` builds the Node.js application.
- `Dockerfile-backend` builds the Flask application.
- `frontend/` contains the Express server, views, and npm dependencies.
- `backend/` contains the Flask server, data logic, and Python dependencies.

## Requirements

- Docker Engine
- Docker Compose (`docker compose` or the legacy `docker-compose` command)
- Network access during the first image build so Docker can download the base images and dependencies from npm and PyPI

## Start the application

Run these commands from the project directory:

```sh
docker compose up --build -d
```

If your installation uses the legacy Compose command, use:

```sh
docker-compose up --build -d
```

Compose builds both images, creates the shared `app-network`, and starts the services in the background. The frontend waits for the backend container to start. The application is available at:

- Frontend home: <http://localhost:3000/>
- Frontend page that fetches backend data: <http://localhost:3000/api>
- Flask backend JSON API: <http://localhost:8000/api>
- Flask backend health greeting: <http://localhost:8000/>

The frontend reaches the backend at `http://backend:8000/api`. `backend` is the Compose service name and resolves on the shared Compose network. From the host machine, use `localhost` and the published ports instead.

## Check service status and logs

```sh
docker compose ps
docker compose logs -f
```

For the legacy command, replace `docker compose` with `docker-compose`. To view one service's logs, append `backend` or `frontend`, for example:

```sh
docker compose logs -f backend
```

## Stop the application

```sh
docker compose down
```

This stops and removes the service containers and the Compose network. It keeps the built images. To stop the legacy command version, run `docker-compose down`.

## Rebuild after changes

Rebuild and recreate the containers with:

```sh
docker compose up --build -d
```

The backend and frontend source folders are bind-mounted into their containers, so source changes are visible there. The frontend keeps its container-installed `node_modules` in a separate anonymous volume so the bind mount does not hide installed packages.

## Troubleshooting

- **A build cannot resolve `pypi.org` or npm registry hosts:** check that Docker's build environment can access DNS and the internet, then retry `docker compose up --build -d`. In this project environment, building with BuildKit host networking succeeded:

  ```sh
  docker buildx build --allow network.host --network host --load -t docker_with_node_and_flask-backend -f Dockerfile-backend .
  docker buildx build --allow network.host --network host --load -t docker_with_node_and_flask-frontend -f Dockerfile-frontend .
  docker compose up -d --no-build
  ```

  Host networking is a BuildKit entitlement and may need to be enabled by the Docker builder. Use it only if the normal build cannot resolve package hosts.
- **A container reports permission denied for mounted files on an SELinux host:** the Compose bind mounts include the private `:Z` SELinux relabel option. Make sure the host supports this option and that the project files are readable by Docker.
- **The frontend cannot reach the backend:** check both service logs and make sure the frontend environment value is `BACKEND_URL=http://backend:8000/api`. Container-to-container requests must use the service name `backend`, not `localhost`.
- **A host port is already in use:** stop the other process using port `3000` or `8000`, or change the corresponding published port in `docker-compose.yaml`.

## Run the services without Compose

The backend image is built from `Dockerfile-backend` at the project root, and the frontend image is built from `Dockerfile-frontend` at the project root. Build them with:

```sh
docker build -f Dockerfile-backend -t node-flask-backend .
docker build -f Dockerfile-frontend -t node-flask-frontend .
```

For normal use, Compose is recommended because it creates the shared network and provides the backend URL to the frontend automatically.
