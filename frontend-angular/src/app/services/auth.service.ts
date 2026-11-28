
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface UsuarioAuth {
    id: string;
    email: string;
    rol: 'admin' | 'usuario';
}

interface RespuestaAuth {
    mensaje: string;
    token: string;
    usuario: UsuarioAuth;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:3000/api/auth';

    constructor(private http: HttpClient) { }

    registrarUsuario(email: string, password: string): Observable<{ mensaje: string }> {
        return this.http.post<{ mensaje: string }>(
            `${this.apiUrl}/register`,
            { email, password }
        );
    }

    iniciarSesion(email: string, password: string): Observable<RespuestaAuth> {
        return this.http.post<RespuestaAuth>(
            `${this.apiUrl}/login`,
            { email, password }
        ).pipe(
            tap(respuesta => {
                localStorage.setItem('token', respuesta.token);
                localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
            })
        );
    }
    cerrarSesionServidor(): Observable<{ mensaje: string }> {
        return this.http.post<{ mensaje: string }>(
            `${this.apiUrl}/logout`,
            {}
        );
    }
    cerrarSesion(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
    }

    obtenerToken(): string | null {
        return localStorage.getItem('token');
    }

    obtenerUsuario(): UsuarioAuth | null {
        const usuario = localStorage.getItem('usuario');
        return usuario ? JSON.parse(usuario) as UsuarioAuth : null;
    }

    obtenerRol(): string | null {
        return this.obtenerUsuario()?.rol ?? null;
    }

    esAdministrador(): boolean {
        return this.obtenerRol() === 'admin';
    }

    estaAutenticado(): boolean {
        return !!this.obtenerToken();
    }
}
