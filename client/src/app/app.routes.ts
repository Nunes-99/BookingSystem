import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: 'agenda', loadComponent: () => import('./features/agenda/agenda.component').then(m => m.AgendaComponent) },
  { path: 'novo-agendamento', loadComponent: () => import('./features/novo-agendamento/novo-agendamento.component').then(m => m.NovoAgendamentoComponent) },
  { path: 'clientes', loadComponent: () => import('./features/clientes/clientes.component').then(m => m.ClientesComponent) },
  { path: '', redirectTo: 'agenda', pathMatch: 'full' },
  { path: '**', redirectTo: 'agenda' }
];
