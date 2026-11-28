"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Producto, Usuario } from "@/lib/api";

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

interface StoreContextType {
  token: string | null;
  usuario: Usuario | null;
  carrito: CartItem[];
  setSession: (token: string, usuario: Usuario) => void;
  logout: () => void;
  agregarAlCarrito: (producto: Producto) => void;
  cambiarCantidad: (productoId: string, delta: number) => void;
  limpiarCarrito: () => void;
  totalCarrito: number;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carrito, setCarrito] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedToken = localStorage.getItem("pa4_nx_token");
    const savedUser = localStorage.getItem("pa4_nx_user");
    if (savedToken) setToken(savedToken);
    if (savedUser) {
      try {
        setUsuario(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("pa4_nx_user");
      }
    }
  }, []);

  const setSession = (newToken: string, newUser: Usuario) => {
    setToken(newToken);
    setUsuario(newUser);
    localStorage.setItem("pa4_nx_token", newToken);
    localStorage.setItem("pa4_nx_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUsuario(null);
    setCarrito([]);
    localStorage.removeItem("pa4_nx_token");
    localStorage.removeItem("pa4_nx_user");
  };

  const agregarAlCarrito = (producto: Producto) => {
    if (producto.stock <= 0) return;
    setCarrito((prev) => {
      const existing = prev.find((i) => i.producto._id === producto._id);
      if (existing) {
        if (existing.cantidad >= producto.stock) return prev;
        return prev.map((i) =>
          i.producto._id === producto._id
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (productoId: string, delta: number) => {
    setCarrito((prev) =>
      prev
        .map((i) => {
          if (i.producto._id !== productoId) return i;
          const nextQty = i.cantidad + delta;
          if (nextQty <= 0) return null;
          if (nextQty > i.producto.stock) return i;
          return { ...i, cantidad: nextQty };
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const limpiarCarrito = () => setCarrito([]);

  const totalCarrito = carrito.reduce(
    (acc, item) => acc + item.producto.precio * item.cantidad,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        token,
        usuario,
        carrito,
        setSession,
        logout,
        agregarAlCarrito,
        cambiarCantidad,
        limpiarCarrito,
        totalCarrito,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de StoreProvider");
  return ctx;
}
