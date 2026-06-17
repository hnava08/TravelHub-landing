const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const authToken = token ?? localStorage.getItem('travelhub_token');

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data.message ||
      data.errors?.correo?.[0] ||
      data.errors?.contrasena?.[0] ||
      Object.values(data.errors ?? {})?.flat?.()?.[0] ||
      `Error ${response.status}: no se pudo completar la solicitud.`;
    throw new Error(message);
  }

  return data;
}

function toQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const qs = query.toString();
  return qs ? `?${qs}` : '';
}

// Auth
export const login = (credentials) =>
  apiRequest('/auth/login', { method: 'POST', body: credentials });
export const register = (payload) =>
  apiRequest('/auth/register', { method: 'POST', body: payload });
export const logout = () => apiRequest('/auth/logout', { method: 'POST' });
export const fetchMe = () => apiRequest('/auth/me');
export const checkoutPlan = (payload) =>
  apiRequest('/auth/plan/checkout', { method: 'POST', body: payload });

// Dashboard
export const fetchDashboard = () => apiRequest('/dashboard');

// Viajes
export const fetchViajes = () => apiRequest('/viajes');
export const fetchViaje = (id) => apiRequest(`/viajes/${id}`);
export const createViaje = (payload) =>
  apiRequest('/viajes', { method: 'POST', body: payload });
export const updateViaje = (id, payload) =>
  apiRequest(`/viajes/${id}`, { method: 'PUT', body: payload });
export const deleteViaje = (id) => apiRequest(`/viajes/${id}`, { method: 'DELETE' });
export const generateShareLink = (id, modo = 'lectura') =>
  apiRequest(`/viajes/${id}/compartir`, { method: 'POST', body: { modo } });
export const fetchSharedViaje = (token) =>
  apiRequest(`/compartir/${token}`, { token: null });

// Eventos (itinerario)
export const createEvento = (viajeId, payload) =>
  apiRequest(`/viajes/${viajeId}/eventos`, { method: 'POST', body: payload });
export const updateEvento = (viajeId, eventoId, payload) =>
  apiRequest(`/viajes/${viajeId}/eventos/${eventoId}`, { method: 'PUT', body: payload });
export const deleteEvento = (viajeId, eventoId) =>
  apiRequest(`/viajes/${viajeId}/eventos/${eventoId}`, { method: 'DELETE' });

// Colaboradores
export const inviteColaborador = (viajeId, payload) =>
  apiRequest(`/viajes/${viajeId}/colaboradores`, { method: 'POST', body: payload });
export const removeColaborador = (viajeId, userId) =>
  apiRequest(`/viajes/${viajeId}/colaboradores/${userId}`, { method: 'DELETE' });

// Catálogo
export const fetchAtractivos = (params) =>
  apiRequest(`/atractivos${toQuery(params)}`);
export const createAtractivo = (payload) =>
  apiRequest('/atractivos', { method: 'POST', body: payload });
export const updateAtractivo = (id, payload) =>
  apiRequest(`/atractivos/${id}`, { method: 'PUT', body: payload });
export const deleteAtractivo = (id) =>
  apiRequest(`/atractivos/${id}`, { method: 'DELETE' });
export const fetchExperiencias = (params) =>
  apiRequest(`/experiencias${toQuery(params)}`);
export const fetchExperiencia = (id) => apiRequest(`/experiencias/${id}`);
export const createExperiencia = (payload) =>
  apiRequest('/experiencias', { method: 'POST', body: payload });
export const updateExperiencia = (id, payload) =>
  apiRequest(`/experiencias/${id}`, { method: 'PUT', body: payload });
export const deleteExperiencia = (id) =>
  apiRequest(`/experiencias/${id}`, { method: 'DELETE' });
export const fetchRutas = (params) => apiRequest(`/rutas${toQuery(params)}`);
export const createRuta = (payload) => apiRequest('/rutas', { method: 'POST', body: payload });
export const updateRuta = (id, payload) =>
  apiRequest(`/rutas/${id}`, { method: 'PUT', body: payload });
export const deleteRuta = (id) => apiRequest(`/rutas/${id}`, { method: 'DELETE' });
export const fetchRuta = (id) => apiRequest(`/rutas/${id}`);

// Reservas
export const fetchReservas = () => apiRequest('/reservas');
export const createReserva = (payload) =>
  apiRequest('/reservas', { method: 'POST', body: payload });
export const updateReserva = (id, payload) =>
  apiRequest(`/reservas/${id}`, { method: 'PUT', body: payload });
export const deleteReserva = (id) =>
  apiRequest(`/reservas/${id}`, { method: 'DELETE' });
