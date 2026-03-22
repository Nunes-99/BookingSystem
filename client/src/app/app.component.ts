import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject, takeUntil } from 'rxjs';
import { SignalRService } from './core/services/signalr.service';
import { AuthService, AuthUser } from './core/services/auth.service';
import { ThemeService, Theme } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatSnackBarModule, MatDividerModule
  ],
  template: `
    <div class="app-wrapper" *ngIf="isAuthenticated; else loginView">
      <!-- Top Navbar -->
      <nav class="navbar">
        <div class="navbar-inner">
          <div class="navbar-left">
            <a routerLink="/dashboard" class="navbar-brand">
              <div class="brand-icon">B</div>
              <span class="brand-text">BookingSystem</span>
            </a>
            <div class="nav-links hide-mobile">
              <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
                <mat-icon>dashboard</mat-icon>
                <span>Dashboard</span>
              </a>
              <a routerLink="/agenda" routerLinkActive="active" class="nav-link">
                <mat-icon>calendar_today</mat-icon>
                <span>Agenda</span>
              </a>
              <a routerLink="/novo-agendamento" routerLinkActive="active" class="nav-link">
                <mat-icon>add_circle</mat-icon>
                <span>Novo Agendamento</span>
              </a>
              <a routerLink="/profissionais" routerLinkActive="active" class="nav-link">
                <mat-icon>badge</mat-icon>
                <span>Profissionais</span>
              </a>
              <a routerLink="/servicos" routerLinkActive="active" class="nav-link">
                <mat-icon>design_services</mat-icon>
                <span>Servicos</span>
              </a>
              <a routerLink="/clientes" routerLinkActive="active" class="nav-link">
                <mat-icon>people</mat-icon>
                <span>Clientes</span>
              </a>
            </div>
          </div>

          <div class="navbar-right">
            <div class="connection-indicator" [class.online]="connectionStatus === 'connected'">
              <span class="indicator-dot"></span>
            </div>

            <button class="theme-toggle" (click)="toggleTheme()" [title]="currentTheme === 'dark' ? 'Modo claro' : 'Modo escuro'">
              <mat-icon>{{ currentTheme === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>

            <div class="user-menu" [matMenuTriggerFor]="userMenu">
              <div class="user-avatar">{{ userInitials }}</div>
              <span class="user-name hide-mobile">{{ currentUser?.name }}</span>
              <mat-icon class="hide-mobile">expand_more</mat-icon>
            </div>

            <mat-menu #userMenu="matMenu" xPosition="before">
              <div class="menu-user-info">
                <div class="menu-avatar">{{ userInitials }}</div>
                <div>
                  <strong>{{ currentUser?.name }}</strong>
                  <span class="menu-email">{{ currentUser?.email }}</span>
                </div>
              </div>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="logout()">
                <mat-icon>logout</mat-icon>
                <span>Sair</span>
              </button>
            </mat-menu>

            <!-- Mobile hamburger -->
            <button class="hamburger-btn hide-desktop" (click)="mobileMenuOpen = !mobileMenuOpen">
              <mat-icon>{{ mobileMenuOpen ? 'close' : 'menu' }}</mat-icon>
            </button>
          </div>
        </div>
      </nav>

      <!-- Mobile Menu Overlay -->
      <div class="mobile-overlay" *ngIf="mobileMenuOpen" (click)="mobileMenuOpen = false"></div>
      <div class="mobile-menu" [class.open]="mobileMenuOpen">
        <a routerLink="/dashboard" routerLinkActive="active" class="mobile-link" (click)="mobileMenuOpen = false">
          <mat-icon>dashboard</mat-icon> Dashboard
        </a>
        <a routerLink="/agenda" routerLinkActive="active" class="mobile-link" (click)="mobileMenuOpen = false">
          <mat-icon>calendar_today</mat-icon> Agenda
        </a>
        <a routerLink="/novo-agendamento" routerLinkActive="active" class="mobile-link" (click)="mobileMenuOpen = false">
          <mat-icon>add_circle</mat-icon> Novo Agendamento
        </a>
        <a routerLink="/profissionais" routerLinkActive="active" class="mobile-link" (click)="mobileMenuOpen = false">
          <mat-icon>badge</mat-icon> Profissionais
        </a>
        <a routerLink="/servicos" routerLinkActive="active" class="mobile-link" (click)="mobileMenuOpen = false">
          <mat-icon>design_services</mat-icon> Servicos
        </a>
        <a routerLink="/clientes" routerLinkActive="active" class="mobile-link" (click)="mobileMenuOpen = false">
          <mat-icon>people</mat-icon> Clientes
        </a>
      </div>

      <!-- Main Content -->
      <main class="main-content">
        <div class="content-container">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>

    <ng-template #loginView>
      <router-outlet></router-outlet>
    </ng-template>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
      background: var(--bg-secondary);
    }

    /* Navbar */
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 72px;
      background: var(--navbar-bg);
      box-shadow: var(--navbar-shadow);
      z-index: 1000;
    }
    .navbar-inner {
      max-width: 1400px;
      margin: 0 auto;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
    }
    .navbar-left {
      display: flex;
      align-items: center;
      gap: 32px;
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
    }
    .brand-icon {
      width: 36px;
      height: 36px;
      background: var(--primary);
      color: #fff;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 18px;
    }
    .brand-text {
      font-weight: 700;
      font-size: 18px;
      color: var(--text-primary);
    }

    /* Nav Links */
    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 24px;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      color: var(--text-secondary);
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    .nav-link mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .nav-link:hover {
      background: var(--bg-secondary);
      color: var(--text-primary);
    }
    .nav-link.active {
      background: var(--primary);
      color: #fff;
    }
    .nav-link.active mat-icon {
      color: #fff;
    }

    /* Navbar Right */
    .navbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .connection-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--danger);
      transition: background 0.3s ease;
    }
    .connection-indicator.online {
      background: var(--success);
      box-shadow: 0 0 8px rgba(0, 166, 153, 0.4);
    }

    .theme-toggle {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      transition: all 0.2s ease;
    }
    .theme-toggle:hover {
      background: var(--bg-secondary);
      color: var(--text-primary);
    }
    .theme-toggle mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    /* User Menu */
    .user-menu {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 24px;
      cursor: pointer;
      transition: background 0.2s ease;
      border: 1px solid var(--border-color);
    }
    .user-menu:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--primary);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 13px;
    }
    .user-name {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-primary);
    }
    .user-menu mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--text-secondary);
    }

    /* User menu dropdown */
    .menu-user-info {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
    }
    .menu-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--primary);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 15px;
    }
    .menu-user-info strong {
      display: block;
      font-size: 14px;
      color: var(--text-primary);
    }
    .menu-email {
      display: block;
      font-size: 12px;
      color: var(--text-secondary);
      margin-top: 2px;
    }

    /* Hamburger */
    .hamburger-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      color: var(--text-primary);
      display: flex;
      align-items: center;
    }

    /* Mobile menu */
    .mobile-overlay {
      position: fixed;
      inset: 0;
      background: var(--overlay-bg);
      z-index: 998;
    }
    .mobile-menu {
      position: fixed;
      top: 72px;
      right: -280px;
      width: 280px;
      bottom: 0;
      background: var(--navbar-bg);
      z-index: 999;
      transition: right 0.3s ease;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      box-shadow: -4px 0 16px rgba(0,0,0,0.1);
    }
    .mobile-menu.open {
      right: 0;
    }
    .mobile-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 12px;
      text-decoration: none;
      font-size: 15px;
      font-weight: 500;
      color: var(--text-secondary);
      transition: all 0.2s ease;
    }
    .mobile-link:hover, .mobile-link.active {
      background: var(--bg-secondary);
      color: var(--primary);
    }
    .mobile-link.active {
      background: rgba(255, 56, 92, 0.08);
    }

    /* Main Content */
    .main-content {
      padding-top: 72px;
      min-height: 100vh;
    }
    .content-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 32px 24px;
    }

    /* Responsive */
    @media (max-width: 1024px) {
      .nav-link span { display: none; }
      .nav-link { padding: 8px 10px; }
    }
    @media (max-width: 768px) {
      .navbar-inner { padding: 0 16px; }
      .content-container { padding: 20px 16px; }
      .brand-text { display: none; }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  connectionStatus = 'disconnected';
  isAuthenticated = false;
  currentUser: AuthUser | null = null;
  currentTheme: Theme = 'light';
  mobileMenuOpen = false;

  private destroy$ = new Subject<void>();

  constructor(
    private signalR: SignalRService,
    private authService: AuthService,
    private themeService: ThemeService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  get userInitials(): string {
    if (!this.currentUser?.name) return '?';
    return this.currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  ngOnInit(): void {
    this.themeService.getTheme().pipe(takeUntil(this.destroy$)).subscribe(theme => {
      this.currentTheme = theme;
    });

    this.authService.getCurrentUser().pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.currentUser = user;
      this.isAuthenticated = this.authService.isAuthenticated();
      if (this.isAuthenticated) {
        this.signalR.start();
      }
    });

    this.signalR.getConnectionStatus().pipe(takeUntil(this.destroy$)).subscribe({
      next: s => this.connectionStatus = s,
      error: () => this.snackBar.open('Erro ao verificar status da conexao', 'OK', { duration: 3000 })
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.signalR.stop();
    this.authService.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
