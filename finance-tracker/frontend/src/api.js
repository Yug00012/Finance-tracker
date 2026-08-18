const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  register: (email, password, name) =>
    request("/auth/register", { method: "POST", body: { email, password, name } }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password } }),

  getTransactions: (token, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/transactions${query ? `?${query}` : ""}`, { token });
  },
  getSummary: (token, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/transactions/summary${query ? `?${query}` : ""}`, { token });
  },
  createTransaction: (token, data) =>
    request("/transactions", { method: "POST", body: data, token }),
  updateTransaction: (token, id, data) =>
    request(`/transactions/${id}`, { method: "PUT", body: data, token }),
  deleteTransaction: (token, id) =>
    request(`/transactions/${id}`, { method: "DELETE", token }),
};
