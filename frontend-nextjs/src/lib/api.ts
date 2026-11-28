const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export interface Usuario {
  id: string;
  email: string;
  rol: string;
}

export interface Producto {
  _id: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  descripcion?: string;
}

export interface Pedido {
  _id: string;
  total: number;
  estado: string;
  direccionEnvio: string;
  createdAt?: string;
  items: {
    producto?: string;
    nombre: string;
    precioUnitario: number;
    cantidad: number;
    subtotal: number;
  }[];
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.mensaje || `Error HTTP ${res.status}`);
  }

  return data as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ mensaje: string; token: string; usuario: Usuario }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string) =>
    request<{ mensaje: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getProductos: (token: string) =>
    request<Producto[]>("/productos", { method: "GET" }, token),

  crearPedido: (
    token: string,
    payload: {
      items: { productoId: string; cantidad: number }[];
      direccionEnvio: string;
    }
  ) =>
    request<{ mensaje: string; pedido: Pedido }>(
      "/pedidos",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),

  getMisPedidos: (token: string) =>
    request<Pedido[]>("/pedidos/mis-pedidos", { method: "GET" }, token),
};
