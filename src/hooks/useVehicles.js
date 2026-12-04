// src/hooks/useVehicles.js
// Loads the list of cars from the database ONCE for the whole app.
// The first component that needs the cars starts the request; every other
// component (and every later page) reuses the same result instantly.
import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

let cachedVehicles = null; // the cars, after the first successful load
let pendingRequest = null; // the request that is running right now (shared)

export function useVehicles() {
  const [vehicles, setVehicles] = useState(cachedVehicles || []);
  const [loading, setLoading] = useState(!cachedVehicles);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cachedVehicles) return; // already loaded: nothing to do

    if (!pendingRequest) {
      pendingRequest = apiFetch('/api/vehicles').then((data) => {
        cachedVehicles = data;
        return data;
      });
    }

    pendingRequest
      .then((data) => setVehicles(data))
      .catch((err) => {
        pendingRequest = null; // allow a retry next time
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return { vehicles, loading, error };
}
