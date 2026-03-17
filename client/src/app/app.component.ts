import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SignalRService } from './core/services/signalr.service';
@Component({ selector: 'app-root', standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <div class="app-container">
      <nav class="sidebar">
        <div class="sidebar-header"><h2>BookingSystem</h2></div>
        <a routerLink="/agenda" routerLinkActive="active"><mat-icon>calendar_today</mat-icon> Agenda</a>
        <a routerLink="/novo-agendamento" routerLinkActive="active"><mat-icon>add_circle</mat-icon> Novo Agendamento</a>
        <a routerLink="/clientes" routerLinkActive="active"><mat-icon>people</mat-icon> Clientes</a>
        <div class="connection-badge" [class.connected]="connectionStatus==='connected'" [class.disconnected]="connectionStatus!=='connected'">
          <mat-icon>{{connectionStatus==='connected'?'wifi':'wifi_off'}}</mat-icon> {{connectionStatus==='connected'?'Conectado':'Desconectado'}}
        </div>
      </nav>
      <main class="main-content"><router-outlet></router-outlet></main>
    </div>
  `,
  styles: [`
    .app-container{display:flex;min-height:100vh}
    .sidebar{width:260px;background:#14532D;padding:20px 0;display:flex;flex-direction:column}
    .sidebar-header{padding:0 16px 20px} .sidebar-header h2{color:#fff;margin:0;font-size:22px}
    .sidebar a{color:rgba(255,255,255,.7);text-decoration:none;display:flex;align-items:center;gap:12px;padding:12px 16px;margin:2px 8px;border-radius:8px;font-size:14px}
    .sidebar a.active,.sidebar a:hover{background:rgba(255,255,255,.15);color:#fff}
    .sidebar a mat-icon{color:rgba(255,255,255,.7)} .sidebar a.active mat-icon{color:#fff}
    .connection-badge{margin-top:auto;padding:12px 16px;display:flex;align-items:center;gap:8px;font-size:12px;color:rgba(255,255,255,.6)}
    .connection-badge mat-icon{font-size:16px;width:16px;height:16px}
    .connected{color:#10b981!important} .disconnected{color:#ef4444!important}
    .main-content{flex:1;padding:32px;background:#F0FDF4}
  `]
})
export class AppComponent implements OnInit {
  connectionStatus = 'disconnected';
  constructor(private signalR: SignalRService) {}
  ngOnInit(): void {
    this.signalR.start();
    this.signalR.getConnectionStatus().subscribe(s => this.connectionStatus = s);
  }
}
