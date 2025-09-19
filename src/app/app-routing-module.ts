import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HabitacionesComponent } from './components/habitaciones/habitaciones.component';
import { Huespedes } from './components/huespedes/huespedes';
import { Reservas } from './components/reservas/reservas';
import { UsuariosComponent } from './components/usuarios/usuarios.component';
import { LoginComponent } from './components/login/login.component';
import { DahsboardComponent } from './components/dahsboard/dahsboard.component';
import { AuthGuard } from './guards/auth.guards';
import { Roles } from './constants/constants';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard', component: DahsboardComponent, canActivate: [AuthGuard],
    children: [
      { path: 'habitaciones', component: HabitacionesComponent, canActivate: [AuthGuard] },
      { path: 'huespedes', component: Huespedes, canActivate: [AuthGuard] },
      { path: 'reservas', component: Reservas, canActivate: [AuthGuard] },
      { path: 'usuarios', component: UsuariosComponent, canActivate: [AuthGuard], data: { roles: [Roles.ADMIN] } }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }