# LocationGuider Backend

LocationGuider Backend is a Spring Boot 3 application that serves route details to the existing React frontend at `http://localhost:5173`.

## Tech stack

- Java 17
- Spring Boot
- Maven
- REST API
- WebClient
- Lombok

## API URLs used

- OpenRouteService geocoding: `https://api.openrouteservice.org/geocode/search`
- OpenRouteService directions: `https://api.openrouteservice.org/v2/directions/driving-car`
- Overpass API: `https://overpass-api.de/api/interpreter`

## Configuration

Set the OpenRouteService API key before starting the application:

```powershell
$env:ORS_API_KEY="your_openrouteservice_api_key"
```

For local development in this workspace, you can also place `ORS_API_KEY=...` in the root `.env` file. The backend imports that file directly during startup, and the VS Code `backend: run` task also loads the same value before starting the server.

The server runs on `http://localhost:8080`.

## Endpoint

`POST /route/details`

Sample request:

```json
{
  "source": "Delhi",
  "destination": "Jaipur"
}
```

Sample response:

```json
{
  "distance": "280 km",
  "duration": "5 hours",
  "tolls": [
    {
      "name": "Toll Plaza 1",
      "distance": "70 km",
      "lat": 28.684537,
      "lng": 76.940121
    }
  ],
  "restPoints": [
    {
      "name": "Murthal Dhaba",
      "distance": "60 km",
      "lat": 28.7092,
      "lng": 77.1664
    }
  ],
  "fuelStations": [
    {
      "name": "Indian Oil Pump",
      "distance": "40 km",
      "lat": 28.6431,
      "lng": 77.0827
    }
  ],
  "hotels": [
    {
      "name": "Highway King Hotel",
      "distance": "80 km",
      "lat": 28.8194,
      "lng": 76.9978
    }
  ],
  "touristPlaces": [
    {
      "name": "Neemrana Fort",
      "distance": "100 km",
      "lat": 27.9889,
      "lng": 76.3896
    }
  ]
}
```

The backend always returns this field structure exactly:

- `distance`
- `duration`
- `tolls`
- `restPoints`
- `fuelStations`
- `hotels`
- `touristPlaces`

## How it works

1. Geocodes source and destination with OpenRouteService.
2. Fetches the route summary and geometry from OpenRouteService.
3. Samples route points every 25 km.
4. Queries Overpass around each sampled point for fuel stations, restaurants, hotels, and attractions.
5. Deduplicates and sorts results by approximate route distance.
6. Generates mock toll plazas from sampled route points because free APIs do not expose toll pricing data.

## Run locally

```powershell
# From the workspace root
mvn -f backend/pom.xml spring-boot:run

# Or run from this backend directory
mvn spring-boot:run
```

Running `mvn spring-boot:run` from the workspace root without `-f backend/pom.xml` fails because the Maven project is not located at the repository root.

If startup fails with `Port 8080 was already in use`, either stop the conflicting process or override the port:

```powershell
$env:SERVER_PORT="8081"
mvn -f backend/pom.xml spring-boot:run
```

In PowerShell, an unquoted argument such as `-Dspring-boot.run.arguments=--server.port=8081` may be parsed incorrectly by the shell. Either use `SERVER_PORT` as shown above or quote the full Maven property argument:

```powershell
mvn -f backend/pom.xml '-Dspring-boot.run.arguments=--server.port=8081' spring-boot:run
```

## Build

```powershell
mvn -f backend/pom.xml clean package
```
