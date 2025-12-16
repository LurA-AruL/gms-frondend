const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken() {
  try {
    return localStorage.getItem("token");
  } catch (err) {
    return null;
  }
}

function authHeaders(contentType = "application/json") {
  const token = getToken();
  const headers = {};
  if (contentType) headers["Content-Type"] = contentType;
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

export async function login({ email, password } = {}) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  return handleResponse(res);
}

async function handleResponse(res) {
  // If unauthorized, clear token so client state resets
  if (res.status === 401) {
    try {
      localStorage.removeItem("token");
    } catch (e) {}
    const body = await res.json().catch(() => ({}));
    throw { message: body?.message || "Unauthorized", status: 401 };
  }
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw payload;
  return payload;
}

export async function forgotPassword({ email } = {}) {
  const res = await fetch(`${API_BASE}/auth/forgot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  return handleResponse(res);
}

export async function createMember(member = {}) {
  const res = await fetch(`${API_BASE}/members`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(member),
  });

  const payload = await res.json();
  if (!res.ok) throw payload;
  return payload;
}

export async function getMembers({ status, q } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  const url =
    `${API_BASE}/members` + (params.toString() ? `?${params.toString()}` : "");
  const res = await fetch(url, { headers: authHeaders(null) });
  return handleResponse(res);
}

export async function getMember(id) {
  const res = await fetch(`${API_BASE}/members/${id}`, {
    headers: authHeaders(null),
  });
  return handleResponse(res);
}

export async function addPayment(memberId, payload = {}) {
  const res = await fetch(`${API_BASE}/members/${memberId}/payments`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function sendOtp(memberId) {
  const res = await fetch(`${API_BASE}/members/${memberId}/send-otp`, {
    method: "POST",
    headers: authHeaders(null),
  });
  return handleResponse(res);
}

export async function verifyOtp(memberId, code) {
  const res = await fetch(`${API_BASE}/members/${memberId}/verify-otp`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ code }),
  });
  return handleResponse(res);
}

export async function registerUser(payload = {}) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return handleResponse(res);
}

export default {
  login,
  forgotPassword,
  createMember,
  registerUser,
  getMembers,
  getMember,
  addPayment,
  sendOtp,
  verifyOtp,
};
