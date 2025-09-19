import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { Roles, Permisos, RolePermisos } from '../constants/constants';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private autoUrl: string = environment.authUrl; // Ajusta el nombre de la variable según tu entorno
  private tokenKey: string = 'auto-token';
  private payload: any | null = null;

  constructor(private http: HttpClient, private router: Router) {
    this.decodeToken();
  }

  login(username: string, password: string) {
    return this.http.post<{ token: string }>(this.autoUrl, { username, password }).pipe(
      tap(response => {
        if (response && response.token) {
          localStorage.setItem(this.tokenKey, response.token);
          this.decodeToken();
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired();
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      return payload.exp < now;
    } catch (e) {
      return true;
    }
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.payload = null;
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // FUNCIONES PARA LOS ROLES DE USUARIO

  private decodeToken(): void {
    const token = this.getToken();
    if (token) {
      try {
        this.payload = JSON.parse(atob(token.split('.')[1]));
      } catch (e) {
        this.payload = null;
      }
    } else {
      this.payload = null;
    }
  }

  getUsername(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      this.payload = JSON.parse(atob(token.split('.')[1]));
      return this.payload.sub || null;
    } catch (e) {
      return null;
    }
  }

  getRoles(): string[] {
    if (this.payload) this.decodeToken();
    return this.payload?.roles || [];
  }

  hasRole(role: string): boolean {
    return this.getRoles().includes(role);
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.getRoles().includes(role));
  }

  // MÉTODOS PARA MANEJO DE PERMISOS

  /**
   * Obtiene todos los permisos del usuario basado en sus roles
   */
  getPermisos(): string[] {
    const userRoles = this.getRoles();
    const permisos = new Set<string>();
    
    userRoles.forEach(role => {
      const rolePermisos = RolePermisos[role] || [];
      rolePermisos.forEach(permiso => permisos.add(permiso));
    });
    
    return Array.from(permisos);
  }

  /**
   * Verifica si el usuario tiene un permiso específico
   */
  hasPermiso(permiso: string): boolean {
    return this.getPermisos().includes(permiso);
  }

  /**
   * Verifica si el usuario tiene alguno de los permisos especificados
   */
  hasAnyPermiso(permisos: string[]): boolean {
    return permisos.some(permiso => this.hasPermiso(permiso));
  }

  /**
   * Verifica si el usuario tiene todos los permisos especificados
   */
  hasAllPermisos(permisos: string[]): boolean {
    return permisos.every(permiso => this.hasPermiso(permiso));
  }

  /**
   * Obtiene el tipo de usuario (para mostrar en UI)
   */
  getTipoUsuario(): string {
    if (this.hasRole(Roles.ADMIN)) return 'Gerente';
    if (this.hasRole(Roles.USER)) return 'Recepcionista';
    return 'Usuario';
  }

  /**
   * Verifica si es administrador
   */
  isAdmin(): boolean {
    return this.hasRole(Roles.ADMIN);
  }

  /**
   * Verifica si es recepcionista
   */
  isRecepcionista(): boolean {
    return this.hasRole(Roles.USER) && !this.hasRole(Roles.ADMIN);
  }

  /**
   * Obtiene permisos específicos para habitaciones
   */
  getPermisosHabitaciones() {
    return {
      ver: this.hasPermiso(Permisos.HABITACIONES_VER),
      crear: this.hasPermiso(Permisos.HABITACIONES_CREAR),
      editar: this.hasPermiso(Permisos.HABITACIONES_EDITAR),
      eliminar: this.hasPermiso(Permisos.HABITACIONES_ELIMINAR),
      cambiarPrecios: this.hasPermiso(Permisos.HABITACIONES_CAMBIAR_PRECIOS),
      cambiarEstados: this.hasPermiso(Permisos.HABITACIONES_CAMBIAR_ESTADOS)
    };
  }

  /**
   * Obtiene permisos específicos para usuarios
   */
  getPermisosUsuarios() {
    return {
      ver: this.hasPermiso(Permisos.USUARIOS_VER),
      crear: this.hasPermiso(Permisos.USUARIOS_CREAR),
      editar: this.hasPermiso(Permisos.USUARIOS_EDITAR),
      eliminar: this.hasPermiso(Permisos.USUARIOS_ELIMINAR)
    };
  }

  /**
   * Obtiene permisos específicos para huéspedes
   */
  getPermisosHuespedes() {
    return {
      ver: this.hasPermiso(Permisos.HUESPEDES_VER),
      crear: this.hasPermiso(Permisos.HUESPEDES_CREAR),
      editar: this.hasPermiso(Permisos.HUESPEDES_EDITAR),
      eliminar: this.hasPermiso(Permisos.HUESPEDES_ELIMINAR)
    };
  }

  /**
   * Obtiene permisos específicos para reservas
   */
  getPermisosReservas() {
    return {
      ver: this.hasPermiso(Permisos.RESERVAS_VER),
      crear: this.hasPermiso(Permisos.RESERVAS_CREAR),
      editar: this.hasPermiso(Permisos.RESERVAS_EDITAR),
      eliminar: this.hasPermiso(Permisos.RESERVAS_ELIMINAR),
      checkin: this.hasPermiso(Permisos.RESERVAS_CHECKIN),
      checkout: this.hasPermiso(Permisos.RESERVAS_CHECKOUT)
    };
  }
}

