# SmartRent Middleware

A lightweight, secure Node.js middleware application to sit between Home Assistant and the SmartRent API.

## Requirements

### Environment Variables

The following environment variables must be provided when starting the container:

- `SR_EMAIL`: The email address used to log into SmartRent.
- `SR_PASSWORD`: The password used to log into SmartRent.
- `API_USERNAME`: The username for the middleware's HTTP Basic Authentication.
- `API_PASSWORD`: The password for the middleware's HTTP Basic Authentication.
- `PORT` (Optional): The port on which the server listens (defaults to 3000).

## Running with Docker

Building the container:

```bash
docker build -t smartrent-middleware .
```

Running the container:

```bash
docker run -d \
  --name smartrent-middleware \
  -p 3000:3000 \
  -e SR_EMAIL=your_smartrent_email \
  -e SR_PASSWORD=your_smartrent_password \
  -e API_USERNAME=api \
  -e API_PASSWORD=your_api_password \
  smartrent-middleware
```

## API Endpoints

All endpoints require HTTP Basic Authentication using the `API_USERNAME` and `API_PASSWORD` environment variables.

All endpoints require a JSON body with the `deviceId` of the lock:

```json
{
  "deviceId": 195764
}
```

### 1. Get Lock Status

- **Endpoint:** `POST /smartrent/lock/status`
- **Description:** Gets the current status of the lock.
- **Returns:** JSON representation of the `locked` attribute object from the SmartRent API.

### 2. Unlock

- **Endpoint:** `POST /smartrent/lock/unlock`
- **Description:** Unlocks the lock.
- **Returns:** JSON representation of the `locked` attribute object from the SmartRent API.

### 3. Lock

- **Endpoint:** `POST /smartrent/lock/lock`
- **Description:** Locks the lock.
- **Returns:** JSON representation of the `locked` attribute object from the SmartRent API.
