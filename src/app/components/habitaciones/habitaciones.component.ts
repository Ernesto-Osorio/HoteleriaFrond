import { Component, OnInit } from '@angular/core';
import { HabitacionResponse } from '../../models/HabitacionModel';
import { HabitacionesService } from '../../services/habitaciones.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Permisos } from '../../constants/constants';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-habitaciones',
  standalone: false,
  templateUrl: './habitaciones.component.html',
  styleUrls: ['./habitaciones.css']
})
export class HabitacionesComponent implements OnInit {
  habitaciones: HabitacionResponse[] = [];
  showForm: boolean = false;
  habitacionForm: FormGroup;
  modalText: String = 'Nueva Habitación';
  selectedHabitacion: HabitacionResponse | null = null;
  isEditMode: boolean = false;
  showActions: boolean = true;

  // Opciones predefinidas
  tiposHabitacion = [
    { value: 'Individual', label: 'Individual' },
    { value: 'Doble', label: 'Doble' },
    { value: 'Suite', label: 'Suite' }
  ];

  estadosHabitacion = [
    { value: 'Disponible', label: 'Disponible 🟢', icon: '🟢' },
    { value: 'Ocupada', label: 'Ocupada 🔴', icon: '🔴' },
    { value: 'En limpieza', label: 'En limpieza 🧼', icon: '🧼' },
    { value: 'En mantenimiento', label: 'En mantenimiento 🔧', icon: '🔧' }
  ];

  // Permisos del usuario
  permisos: any;

  constructor(
    private habitacionesService: HabitacionesService, 
    private formBuilder: FormBuilder,
    private authService: AuthService
  ) {
    // Obtener permisos del usuario
    this.permisos = this.authService.getPermisosHabitaciones();
    
    this.habitacionForm = formBuilder.group({
      id: [null],
      numero: [null, [
        Validators.required, 
        Validators.min(1),
        Validators.pattern('^[1-9][0-9]*$') // Solo números positivos
      ]],
      tipo: ['', [Validators.required]],
      precio: [null, [
        Validators.required, 
        Validators.min(0.01),
        Validators.pattern('^[0-9]+(\.[0-9]{1,2})?$') // Precio con hasta 2 decimales
      ]],
      capacidad: [null, [
        Validators.required, 
        Validators.min(1),
        Validators.max(10),
        Validators.pattern('^[1-9][0-9]*$') // Solo números enteros positivos
      ]],
      estado: ['Disponible', [Validators.required]],
      descripcion: ['', [
        Validators.required, 
        Validators.minLength(10), 
        Validators.maxLength(255)
      ]]
    });
  }

  ngOnInit(): void {
    this.listarHabitaciones();
  }

  listarHabitaciones(): void {
    this.habitacionesService.getHabitaciones().subscribe({
      next: resp => {
        this.habitaciones = resp;
        console.log(this.habitaciones);
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    this.resetForm();
  }

  resetForm(): void {
    this.modalText = 'Nueva Habitación';
    this.isEditMode = false;
    this.selectedHabitacion = null;
    this.habitacionForm.reset();
  }

  editHabitacion(habitacion: HabitacionResponse): void {
    this.showForm = true;
    this.modalText = 'Editando Habitación ' + habitacion.numero;
    this.isEditMode = true;
    this.selectedHabitacion = habitacion;
    this.habitacionForm.patchValue({
      ...habitacion
    });
  }

  // Validador personalizado para número único
  validarNumeroUnico(): boolean {
    const numeroActual = this.habitacionForm.get('numero')?.value;
    if (!numeroActual) return true;

    const existeNumero = this.habitaciones.some(hab => 
      hab.numero === numeroActual && 
      (!this.isEditMode || hab.id !== this.selectedHabitacion?.id)
    );

    return !existeNumero;
  }

  // Obtener icono según el estado
  getEstadoIcon(estado: string): string {
    const estadoObj = this.estadosHabitacion.find(e => e.value === estado);
    return estadoObj ? estadoObj.icon : '';
  }

  // Obtener mensaje de error personalizado
  getErrorMessage(fieldName: string): string {
    const field = this.habitacionForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} es obligatorio`;
      if (field.errors['min']) return `${fieldName} debe ser mayor a ${field.errors['min'].min}`;
      if (field.errors['max']) return `${fieldName} debe ser menor a ${field.errors['max'].max}`;
      if (field.errors['minlength']) return `${fieldName} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['maxlength']) return `${fieldName} debe tener máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) {
        if (fieldName === 'numero') return 'El número debe ser un entero positivo';
        if (fieldName === 'precio') return 'El precio debe ser un número positivo con máximo 2 decimales';
        if (fieldName === 'capacidad') return 'La capacidad debe ser un número entero entre 1 y 10';
      }
    }
    return '';
  }

  // Métodos para verificar permisos específicos
  puedeCrear(): boolean {
    return this.permisos.crear;
  }

  puedeEditar(): boolean {
    return this.permisos.editar;
  }

  puedeEliminar(): boolean {
    return this.permisos.eliminar;
  }

  puedeCambiarPrecios(): boolean {
    return this.permisos.cambiarPrecios;
  }

  puedeCambiarEstados(): boolean {
    return this.permisos.cambiarEstados;
  }

  // Obtener información del usuario
  getTipoUsuario(): string {
    return this.authService.getTipoUsuario();
  }

  onSubmit(): void {
    // Verificar permisos antes de proceder
    if (this.isEditMode && !this.puedeEditar()) {
      Swal.fire({
        icon: 'error',
        title: 'Sin permisos',
        text: 'No tienes permisos para editar habitaciones.'
      });
      return;
    }

    if (!this.isEditMode && !this.puedeCrear()) {
      Swal.fire({
        icon: 'error',
        title: 'Sin permisos',
        text: 'No tienes permisos para crear habitaciones.'
      });
      return;
    }

    // Validar número único
    if (!this.validarNumeroUnico()) {
      Swal.fire({
        icon: 'error',
        title: 'Número duplicado',
        text: 'Ya existe una habitación con este número. Por favor, elije otro número.'
      });
      return;
    }

    if (this.habitacionForm.valid) {
      const habitacionData = this.habitacionForm.value;
      if (this.isEditMode) {
        this.habitacionesService.putHabitacion(habitacionData, habitacionData.id).subscribe({
          next: habitacion => {
            const index = this.habitaciones.findIndex(hab => hab.id === habitacion.id);
            if (index !== -1) {
              this.habitaciones[index] = habitacion;
            }
            Swal.fire({
              icon: 'success',
              title: 'Habitación Actualizada',
              text: 'La habitación ha sido actualizada exitosamente'
            });
            this.resetForm();
            this.showForm = false;
          }
        });
      } else {
        this.habitacionesService.postHabitacion(habitacionData).subscribe({
          next: habitacion => {
            this.habitaciones.push(habitacion);
            Swal.fire({
              icon: 'success',
              title: 'Habitación Registrada',
              text: 'La habitación ha sido registrada exitosamente'
            });
            this.resetForm();
            this.showForm = false;
          }
        });
      }
    }
  }

  deleteHabitacion(habitacionId: number): void {
    // Verificar permisos
    if (!this.puedeEliminar()) {
      Swal.fire({
        icon: 'error',
        title: 'Sin permisos',
        text: 'No tienes permisos para eliminar habitaciones. Solo los gerentes pueden realizar esta acción.'
      });
      return;
    }

    Swal.fire({
      title: '¿Estás seguro que deseas eliminar la habitación?',
      text: 'Esta acción no se puede deshacer',
      icon: 'question',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33'
    }).then(resp => {
      if (resp.isConfirmed) {
        this.habitacionesService.deleteHabitacion(habitacionId).subscribe({
          next: deleteHabitacion => {
            this.habitaciones = this.habitaciones.filter(hab => hab.id !== habitacionId);
            Swal.fire({
              title: 'Habitación eliminada',
              text: 'La habitación fue eliminada correctamente',
              icon: 'success'
            });
          }
        });
      }
    });
  }
}
