import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';
import { HttpClient } from '@angular/common/http';
import { HabitacionRequest, HabitacionResponse } from '../models/HabitacionModel';
import { catchError, Observable, of, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HabitacionesService {

  private apiUrl: string = environment.apiUrl + '/habitaciones/';

  constructor(private http: HttpClient) { }

  getHabitaciones(): Observable<HabitacionResponse[]> {
    return this.http.get<HabitacionResponse[]>(this.apiUrl).pipe(
      map(habitaciones => habitaciones.sort()),
      catchError(error => {
        console.log('Error al obtener las habitaciones', error);
        return of([]);
      })
    );
  }

  postHabitacion(habitacion: HabitacionRequest): Observable<HabitacionResponse> {
    return this.http.post<HabitacionResponse>(this.apiUrl, habitacion).pipe(
      catchError(error => {
        console.log('Error al registrar la habitación', error);
        throw error;
      })
    );
  }

  putHabitacion(habitacion: HabitacionRequest, habitacionId: number): Observable<HabitacionResponse> {
    return this.http.put<HabitacionResponse>(`${this.apiUrl}/${habitacionId}`, habitacion).pipe(
      catchError(error => {
        console.log('Error al actualizar la habitación', error);
        throw error;
      })
    );
  }

  deleteHabitacion(habitacionId: number): Observable<HabitacionResponse> {
    return this.http.delete<HabitacionResponse>(`${this.apiUrl}/${habitacionId}`).pipe(
      catchError(error => {
        console.log('Error al eliminar la habitación', error);
        throw error;
      })
    );
  }
}