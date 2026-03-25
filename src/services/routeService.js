import axios from 'axios'

const routeApi = axios.create({
  baseURL: import.meta.env.VITE_ROUTE_API_URL || 'http://localhost:8080/route/details',
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function fetchRouteDetails({ source, destination }) {
  const { data } = await routeApi.post('', {
    source,
    destination,
  })

  return data
}
