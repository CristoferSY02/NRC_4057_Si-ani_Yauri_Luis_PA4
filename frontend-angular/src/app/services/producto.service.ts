
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto';

@Injectable({
    providedIn: 'root'
})
export class ProductoService {
    private apiUrl = 'http://localhost:3000/api/productos';

    constructor(private http: HttpClient) { }

    listar(): Observable<Producto[]> {
        return this.http.get<Producto[]>(this.apiUrl);
    }

    registrar(producto: Omit<Producto, '_id'>): Observable<Producto> {
        return this.http.post<Producto>(this.apiUrl, producto);
    }

    actualizar(id: string, producto: Partial<Producto>): Observable<Producto> {
        return this.http.put<Producto>(`${this.apiUrl}/${id}`, producto);
    }

    eliminar(id: string): Observable<{ mensaje: string }> {
        return this.http.delete<{ mensaje: string }>(
            `${this.apiUrl}/${id}`
        );
    }
}
