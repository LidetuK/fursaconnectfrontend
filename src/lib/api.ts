export async function registerUser({ email, password, name }: { email: string; password: string; name: string }) {
  const res = await fetch('https://premium-promospace-production.up.railway.app/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error((await res.json()).message || 'Registration failed');
  return res.json();
}

export async function loginUser({ email, password }: { email: string; password: string }) {
  const res = await fetch('https://premium-promospace-production.up.railway.app/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error((await res.json()).message || 'Login failed');
  return res.json();
}

export async function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;

  const res = await fetch('https://premium-promospace-production.up.railway.app/auth/me', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error((await res.json()).message || 'Failed to fetch user');
  const data = await res.json();
  return data.user;
}

export async function registerSme({ email, company_name, password, company_logo }: { email: string; company_name: string; password: string; company_logo: File }) {
  const formData = new FormData();
  formData.append('email', email);
  formData.append('company_name', company_name);
  formData.append('password', password);
  formData.append('company_logo', company_logo);

  const res = await fetch('https://premium-promospace-production.up.railway.app/auth/register-sme', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
  if (!res.ok) throw new Error((await res.json()).message || 'SME registration failed');
  return res.json();
} 