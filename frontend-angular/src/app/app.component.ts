import { Component, OnInit } from '@angular/core';
import { Producto } from './models/producto';
import { ProductoService } from './services/producto.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  productos: Producto[] = [];
  editando = false;
  idEdicion: string | null = null;
  cargando = false;
  error = '';

  autenticado = false;
  modoRegistro = false;

  emailLogin = '';
  passwordLogin = '';
  errorLogin = '';

  emailRegistro = '';
  passwordRegistro = '';
  confirmarPassword = '';
  errorRegistro = '';
  mensajeRegistro = '';

  producto: Producto = this.productoVacio();

  constructor(
    private productoService: ProductoService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.autenticado = this.authService.estaAutenticado();

    if (this.autenticado) {
      this.cargarProductos();
    }
  }

  get esAdmin(): boolean {
    return this.authService.esAdministrador();
  }

  iniciarSesion(): void {
    this.cargando = true;
    this.errorLogin = '';

    this.authService.iniciarSesion(
      this.emailLogin,
      this.passwordLogin
    ).subscribe({
      next: () => {
        this.autenticado = true;
        this.passwordLogin = '';
        this.cargando = false;
        this.cargarProductos();
      },
      error: (err) => {
        this.errorLogin =
          err?.error?.mensaje || 'Correo o contraseña incorrectos.';
        this.cargando = false;
      }
    });
  }

  registrarUsuario(): void {
    this.errorRegistro = '';
    this.mensajeRegistro = '';

    if (this.passwordRegistro.length < 8) {
      this.errorRegistro = 'La contraseña debe tener al menos 8 caracteres.';
      return;
    }

    if (this.passwordRegistro !== this.confirmarPassword) {
      this.errorRegistro = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;

    this.authService.registrarUsuario(
      this.emailRegistro,
      this.passwordRegistro
    ).subscribe({
      next: (respuesta) => {
        this.mensajeRegistro = respuesta.mensaje;
        this.emailLogin = this.emailRegistro;
        this.emailRegistro = '';
        this.passwordRegistro = '';
        this.confirmarPassword = '';
        this.modoRegistro = false;
        this.cargando = false;
      },
      error: (err) => {
        this.errorRegistro =
          err?.error?.mensaje || 'No se pudo registrar el usuario.';
        this.cargando = false;
      }
    });
  }

  cambiarModoRegistro(): void {
    this.modoRegistro = !this.modoRegistro;
    this.errorLogin = '';
    this.errorRegistro = '';
    this.mensajeRegistro = '';
  }

  cerrarSesion(): void {
    this.authService.cerrarSesionServidor().subscribe({
      next: () => this.limpiarSesion(),
      error: () => this.limpiarSesion()
    });
  }

  private limpiarSesion(): void {
    this.authService.cerrarSesion();
    this.autenticado = false;
    this.productos = [];
    this.cancelarEdicion();
    this.emailLogin = '';
    this.passwordLogin = '';
    this.error = '';
  }

  get valorInventario(): number {
    return this.productos.reduce(
      (total, p) => total + Number(p.precio) * Number(p.stock),
      0
    );
  }

  private productoVacio(): Producto {
    return {
      nombre: '',
      categoria: '',
      precio: 0,
      stock: 0,
      descripcion: ''
    };
  }

  cargarProductos(): void {
    this.cargando = true;
    this.error = '';

    this.productoService.listar().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        this.error = err?.error?.mensaje ||
          'No se pudieron cargar los productos.';
        this.cargando = false;
      }
    });
  }

  guardarProducto(): void {
    if (!this.esAdmin) {
      alert('No tienes permisos de administrador.');
      return;
    }

    const datos = {
      nombre: this.producto.nombre.trim(),
      categoria: this.producto.categoria,
      precio: Number(this.producto.precio),
      stock: Number(this.producto.stock),
      descripcion: this.producto.descripcion.trim()
    };

    if (
      !datos.nombre ||
      datos.nombre.length < 2 ||
      !datos.categoria ||
      !datos.descripcion ||
      datos.descripcion.length < 3 ||
      !Number.isFinite(datos.precio) ||
      datos.precio <= 0 ||
      !Number.isInteger(datos.stock) ||
      datos.stock < 0
    ) {
      alert('Completa correctamente todos los campos.');
      return;
    }

    this.cargando = true;
    this.error = '';

    if (this.editando && this.idEdicion) {
      this.productoService.actualizar(this.idEdicion, datos).subscribe({
        next: () => {
          alert('Producto actualizado correctamente en MongoDB.');
          this.cancelarEdicion();
          this.cargarProductos();
        },
        error: (err) => this.manejarError(err, 'actualizar')
      });
    } else {
      this.productoService.registrar(datos).subscribe({
        next: () => {
          alert('Producto registrado correctamente en MongoDB.');
          this.cancelarEdicion();
          this.cargarProductos();
        },
        error: (err) => this.manejarError(err, 'registrar')
      });
    }
  }

  editarProducto(producto: Producto): void {
    if (!this.esAdmin) {
      alert('No tienes permisos de administrador.');
      return;
    }

    if (!producto._id) {
      alert('No se encontró el identificador del producto.');
      return;
    }

    this.producto = { ...producto };
    this.idEdicion = producto._id;
    this.editando = true;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  eliminarProducto(producto: Producto): void {
    if (!this.esAdmin) {
      alert('No tienes permisos de administrador.');
      return;
    }

    if (!producto._id) {
      alert('No se encontró el identificador del producto.');
      return;
    }

    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar el producto "${producto.nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    this.productoService.eliminar(producto._id).subscribe({
      next: () => {
        alert('Producto eliminado de MongoDB.');
        if (this.idEdicion === producto._id) {
          this.cancelarEdicion();
        }
        this.cargarProductos();
      },
      error: (err) => this.manejarError(err, 'eliminar')
    });
  }

  cancelarEdicion(): void {
    this.producto = this.productoVacio();
    this.editando = false;
    this.idEdicion = null;
  }

  private manejarError(err: any, operacion: string): void {
    console.error(`Error al ${operacion} el producto:`, err);
    this.cargando = false;
    this.error =
      err?.error?.mensaje ||
      `No se pudo ${operacion} el producto.`;
    alert(this.error);
  }
}