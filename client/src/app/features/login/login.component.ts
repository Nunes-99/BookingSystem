import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="login-page">
      <div class="login-left">
        <div class="login-branding">
          <div class="brand-icon">B</div>
          <h1>BookingSystem</h1>
          <p>Simplifique seus agendamentos.</p>
          <p>Gerencie profissionais, servicos e clientes em um so lugar.</p>
        </div>
      </div>
      <div class="login-right">
        <div class="login-card">
          <h2>Bem-vindo de volta</h2>
          <p class="subtitle">Faca login para acessar sua conta</p>

          <form (ngSubmit)="login()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required placeholder="seu@email.com">
              <mat-icon matPrefix>email</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Senha</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" [(ngModel)]="password" name="password" required>
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>

            <p class="error-message" *ngIf="errorMessage">{{ errorMessage }}</p>

            <button type="submit" class="bk-btn bk-btn-primary login-btn"
              [disabled]="loading || !email || !password">
              {{ loading ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex;
      min-height: 100vh;
    }

    .login-left {
      flex: 1;
      background: linear-gradient(135deg, #FF385C 0%, #E0314F 50%, #BD1E59 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px;
    }

    .login-branding {
      max-width: 400px;
      color: #fff;
    }

    .brand-icon {
      width: 56px;
      height: 56px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 24px;
      color: #fff;
      margin-bottom: 24px;
    }

    .login-branding h1 {
      font-size: 36px;
      font-weight: 800;
      margin: 0 0 16px;
    }

    .login-branding p {
      font-size: 16px;
      opacity: 0.9;
      line-height: 1.6;
      margin: 0 0 8px;
    }

    .login-right {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px;
      background: var(--bg-secondary);
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--card-bg);
      border-radius: 20px;
      padding: 48px 40px;
      box-shadow: var(--card-shadow);
    }

    .login-card h2 {
      font-size: 26px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 8px;
    }

    .subtitle {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 0 0 32px;
    }

    .full-width { width: 100%; }

    .login-btn {
      width: 100%;
      height: 50px;
      font-size: 16px;
      margin-top: 8px;
      justify-content: center;
    }

    .error-message {
      color: var(--danger);
      font-size: 13px;
      margin: 0 0 12px;
      text-align: center;
      background: rgba(255, 56, 92, 0.06);
      padding: 10px;
      border-radius: 10px;
    }

    @media (max-width: 768px) {
      .login-page { flex-direction: column; }
      .login-left {
        padding: 32px;
        min-height: auto;
      }
      .login-branding h1 { font-size: 24px; }
      .login-right { padding: 24px; }
      .login-card { padding: 32px 24px; }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  hidePassword = true;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router, private snackBar: MatSnackBar) {}

  login(): void {
    this.loading = true;
    this.errorMessage = '';
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.snackBar.open('Login realizado com sucesso!', 'OK', { duration: 2000 });
        this.router.navigate(['/dashboard']);
      },
      error: (e: any) => {
        this.loading = false;
        if (e.status === 401) {
          this.errorMessage = 'Email ou senha invalidos';
        } else {
          this.errorMessage = e.error?.message || 'Erro ao fazer login. Tente novamente.';
        }
      }
    });
  }
}
