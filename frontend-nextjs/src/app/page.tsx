"use client";

import React, { useEffect, useMemo, useState } from "react";
import { api, Pedido, Producto } from "@/lib/api";
import { useStore } from "@/context/StoreContext";

export default function HomePage() {
  const {
    token,
    usuario,
    carrito,
    setSession,
    logout,
    agregarAlCarrito,
    cambiarCantidad,
    limpiarCarrito,
    totalCarrito,
  } = useStore();

  const [modoRegistro, setModoRegistro] = useState(false);
  const [email, setEmail] = useState("prueba@correo.com");
  const [password, setPassword] = useState("12345678");
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSel, setCategoriaSel] = useState("Todas");
  const [loadingData, setLoadingData] = useState(false);

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [direccionEnvio, setDireccionEnvio] = useState("Av. Prueba 123, Lima");
  const [pedidoMsg, setPedidoMsg] = useState<string | null>(null);
  const [pedidoError, setPedidoError] = useState<string | null>(null);
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  const cargarDatos = async (jwt: string) => {
    setLoadingData(true);
    try {
      const [prods, misPeds] = await Promise.all([
        api.getProductos(jwt),
        api.getMisPedidos(jwt),
      ]);
      setProductos(prods);
      setPedidos(misPeds);
    } catch (err) {
      setPedidoError(
        err instanceof Error ? err.message : "Error cargando datos"
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      cargarDatos(token);
    }
  }, [token]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMsg(null);
    setLoadingAuth(true);
    try {
      if (modoRegistro) {
        const res = await api.register(email, password);
        setAuthMsg(res.mensaje || "Registrado. Ahora inicia sesión.");
        setModoRegistro(false);
      } else {
        const res = await api.login(email, password);
        setSession(res.token, res.usuario);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setLoadingAuth(false);
    }
  };

  const categorias = useMemo(() => {
    const set = new Set(productos.map((p) => p.categoria).filter(Boolean));
    return ["Todas", ...Array.from(set)];
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    return productos.filter((p) => {
      const matchCat =
        categoriaSel === "Todas" || p.categoria === categoriaSel;
      const q = busqueda.trim().toLowerCase();
      const matchTexto =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        (p.descripcion || "").toLowerCase().includes(q);
      return matchCat && matchTexto;
    });
  }, [productos, categoriaSel, busqueda]);

  const handleCrearPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || carrito.length === 0) return;
    setPedidoError(null);
    setPedidoMsg(null);
    setEnviandoPedido(true);
    try {
      const payload = {
        items: carrito.map((i) => ({
          productoId: i.producto._id,
          cantidad: i.cantidad,
        })),
        direccionEnvio: direccionEnvio.trim() || "Dirección por confirmar",
      };
      const res = await api.crearPedido(token, payload);
      setPedidoMsg(res.mensaje || "Pedido creado correctamente.");
      limpiarCarrito();
      await cargarDatos(token);
    } catch (err) {
      setPedidoError(
        err instanceof Error ? err.message : "No se pudo crear el pedido"
      );
    } finally {
      setEnviandoPedido(false);
    }
  };

  if (!token) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-white mb-1">
            PA4 · Frontend Next.js
          </h1>
          <p className="text-sm text-slate-400 mb-5">
            {modoRegistro
              ? "Crea una cuenta para comprar en el catálogo"
              : "Inicia sesión para ver productos y realizar pedidos"}
          </p>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-emerald-500"
              />
            </div>

            {authError && (
              <p className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded p-2">
                {authError}
              </p>
            )}
            {authMsg && (
              <p className="text-sm text-emerald-400 bg-emerald-950/50 border border-emerald-800 rounded p-2">
                {authMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loadingAuth}
              className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 font-semibold text-white transition"
            >
              {loadingAuth
                ? "Procesando..."
                : modoRegistro
                ? "Registrarse"
                : "Iniciar sesión"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setModoRegistro(!modoRegistro);
              setAuthError(null);
              setAuthMsg(null);
            }}
            className="mt-4 w-full text-center text-sm text-sky-400 hover:underline"
          >
            {modoRegistro
              ? "¿Ya tienes cuenta? Inicia sesión"
              : "¿No tienes cuenta? Regístrate aquí"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 max-w-6xl mx-auto space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Catálogo y Pedidos · Next.js
          </h1>
          <p className="text-sm text-slate-400">
            Sesión: <span className="text-slate-200">{usuario?.email}</span> (
            <span className="text-emerald-400">{usuario?.rol}</span>)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => cargarDatos(token)}
            className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-sm"
          >
            Actualizar
          </button>
          <button
            onClick={logout}
            className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-2 text-sm font-medium text-white"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="flex-1 min-w-[200px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
            <select
              value={categoriaSel}
              onChange={(e) => setCategoriaSel(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            >
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {loadingData ? (
            <p className="text-slate-400 text-sm">Cargando productos...</p>
          ) : productosFiltrados.length === 0 ? (
            <p className="text-slate-400 text-sm">
              No hay productos que coincidan con el filtro.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productosFiltrados.map((prod) => (
                <div
                  key={prod._id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-semibold text-lg text-white">
                        {prod.nombre}
                      </h2>
                      <span className="text-xs rounded-full bg-slate-800 px-2.5 py-0.5 text-sky-300">
                        {prod.categoria}
                      </span>
                    </div>
                    {prod.descripcion && (
                      <p className="text-sm text-slate-400 mt-1">
                        {prod.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <div>
                      <p className="text-base font-bold text-emerald-400">
                        S/ {prod.precio.toFixed(2)}
                      </p>
                      <p className="text-xs text-slate-400">
                        Stock: {prod.stock}
                      </p>
                    </div>
                    <button
                      disabled={prod.stock <= 0}
                      onClick={() => agregarAlCarrito(prod)}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 px-3 py-2 text-sm font-medium text-white transition"
                    >
                      {prod.stock > 0 ? "Agregar" : "Sin stock"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="rounded-xl border border-slate-800 bg-slate-900 p-5 h-fit space-y-4">
          <h2 className="text-lg font-bold text-white">
            Carrito ({carrito.reduce((a, b) => a + b.cantidad, 0)})
          </h2>

          {carrito.length === 0 ? (
            <p className="text-sm text-slate-400">Tu carrito está vacío.</p>
          ) : (
            <div className="space-y-3">
              {carrito.map(({ producto, cantidad }) => (
                <div
                  key={producto._id}
                  className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-white">{producto.nombre}</p>
                    <p className="text-xs text-slate-400">
                      S/ {(producto.precio * cantidad).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(producto._id, -1)}
                      className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white"
                    >
                      -
                    </button>
                    <span className="w-6 text-center">{cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(producto._id, 1)}
                      className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-between font-bold text-base pt-1">
                <span>Total:</span>
                <span className="text-emerald-400">
                  S/ {totalCarrito.toFixed(2)}
                </span>
              </div>

              <form onSubmit={handleCrearPedido} className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Dirección de envío
                  </label>
                  <input
                    type="text"
                    required
                    value={direccionEnvio}
                    onChange={(e) => setDireccionEnvio(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={enviandoPedido}
                  className="w-full rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 py-2 text-sm font-semibold text-white transition"
                >
                  {enviandoPedido ? "Enviando pedido..." : "Confirmar pedido"}
                </button>
              </form>
            </div>
          )}

          {pedidoMsg && (
            <p className="text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800 rounded p-2">
              {pedidoMsg}
            </p>
          )}
          {pedidoError && (
            <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-800 rounded p-2">
              {pedidoError}
            </p>
          )}
        </aside>
      </div>

      <section className="space-y-3 pt-4 border-t border-slate-800">
        <h2 className="text-xl font-bold text-white">Mis pedidos</h2>
        {pedidos.length === 0 ? (
          <p className="text-sm text-slate-400">Aún no tienes pedidos.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pedidos.map((ped) => (
              <div
                key={ped._id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400">
                    #{ped._id.slice(-6)}
                  </span>
                  <span className="rounded-full bg-amber-500/20 text-amber-300 px-2.5 py-0.5 text-xs font-medium">
                    {ped.estado}
                  </span>
                </div>
                <p className="text-slate-300">
                  Dirección: <span className="text-white">{ped.direccionEnvio}</span>
                </p>
                <ul className="text-xs text-slate-400 list-disc list-inside">
                  {ped.items.map((it, idx) => (
                    <li key={idx}>
                      {it.nombre} x{it.cantidad} — S/ {it.subtotal.toFixed(2)}
                    </li>
                  ))}
                </ul>
                <p className="font-bold text-emerald-400 pt-1">
                  Total: S/ {ped.total.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
