import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'agenda', loadComponent: () => import('./features/agenda/agenda.component').then(m => m.AgendaComponent), canActivate: [authGuard] },
  { path: 'novo-agendamento', loadComponent: () => import('./features/novo-agendamento/novo-agendamento.component').then(m => m.NovoAgendamentoComponent), canActivate: [authGuard] },
  { path: 'profissionais', loadComponent: () => import('./features/profissionais/profissionais.component').then(m => m.ProfissionaisComponent), canActivate: [authGuard] },
  { path: 'servicos', loadComponent: () => import('./features/servicos/servicos.component').then(m => m.ServicosComponent), canActivate: [authGuard] },
  { path: 'clientes', loadComponent: () => import('./features/clientes/clientes.component').then(m => m.ClientesComponent), canActivate: [authGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' }
];
