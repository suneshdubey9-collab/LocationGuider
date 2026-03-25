# LocationGuider

LocationGuider is a full-stack route planning application for India. It helps users search a route between two locations and explore travel insights such as toll plazas, rest points, petrol pumps, EV charging stations, hotels, and tourist places along the way.

## Features

- Route search between source and destination
- Route overview with distance and duration
- Toll plaza visibility along the route
- Rest points and food stops
- Petrol pumps and EV charging stations
- Hotels and stay options
- Tourist places near the route
- Google Maps route visualization

## Tech Stack

- Frontend: React 19, Vite, Tailwind CSS, Axios, React Router
- Backend: Spring Boot 3, Java 17, Maven, WebClient
- External APIs: OpenRouteService, Overpass API, Google Maps JavaScript API

## Project Structure

```text
LocationGuider/
|-- backend/              # Spring Boot backend
|-- src/                  # React frontend source
|-- .env.example          # Environment variable template
|-- package.json          # Frontend package config
|-- README.md
```

## Environment Setup

Create a root `.env` file from `.env.example`.

```env
ORS_API_KEY=your_openrouteservice_api_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_ROUTE_API_URL=http://localhost:8081/route/details
```

`.env` is required locally but must never be committed.

## Local Setup

### Frontend

```powershell
Set-Location F:\VS_Code
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

### Backend

```powershell
Set-Location F:\VS_Code
$env:ORS_API_KEY="your_openrouteservice_api_key"
mvn -f backend/pom.xml spring-boot:run
```

If port `8080` is already in use, run the backend on `8081`:

```powershell
Set-Location F:\VS_Code
$env:ORS_API_KEY="your_openrouteservice_api_key"
$env:SERVER_PORT="8081"
mvn -f backend/pom.xml spring-boot:run
```

## Build

### Frontend Build

```powershell
Set-Location F:\VS_Code
npm run build
```

### Backend Build

```powershell
Set-Location F:\VS_Code
mvn -f backend/pom.xml clean package
```

## API Usage

### Endpoint

`POST /route/details`

### Sample Request

```json
{
  "source": "Delhi, India",
  "destination": "Jaipur, India"
}
```

### Sample Response

```json
{
  "distance": "280 km",
  "duration": "5 hours",
  "tolls": [],
  "restPoints": [],
  "fuelStations": [],
  "hotels": [],
  "touristPlaces": []
}
```

The frontend calls the backend using `VITE_ROUTE_API_URL`. The backend aggregates route data from OpenRouteService and Overpass API and returns a route summary with categorized travel points.

## Production Notes

- Keep `.env` private and out of version control
- Do not commit `node_modules/`, `dist/`, or `target/`
- Configure CORS and environment values per deployment environment
- Use secure API key management in CI/CD and hosting platforms
