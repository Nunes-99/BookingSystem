import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { ClientEditDialogComponent } from './client-edit-dialog.component';
import { ClientService } from '../../core/services/client.service';
import { Client } from '../../core/models/client.model';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSnackBarModule, MatPaginatorModule,
    MatDialogModule, MatTooltipModule, AvatarComponent
  ],
  template: `
    <div class="page fade-in">
      <!-- Header -->
      <div class="page-top">
        <div>
          <h1>Clientes</h1>
          <p>{{ totalCount }} clientes cadastrados</p>
        </div>
        <button class="bk-btn bk-btn-primary" (click)="addClient()">
          <mat-icon>add</mat-icon> Novo Cliente
        </button>
      </div>

      <!-- Search Bar -->
      <div class="search-bar bk-card">
        <mat-icon>search</mat-icon>
        <input type="text" placeholder="Buscar clientes por nome, email ou telefone..."
          [(ngModel)]="search" (ngModelChange)="onSearchChange($event)">
        <button class="clear-btn" *ngIf="search" (click)="search = ''; onSearchChange('')">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-list" *ngIf="loading">
        <div class="skeleton-row" *ngFor="let i of [1,2,3,4,5]">
          <div class="sk-circle"></div>
          <div class="sk-content">
            <div class="sk-line" style="width:40%; height:16px;"></div>
            <div class="sk-line" style="width:60%; height:12px; margin-top:8px;"></div>
          </div>
        </div>
      </div>

      <!-- Empty -->
      <div class="empty-state" *ngIf="!loading && clients.length === 0">
        <div class="empty-icon"><mat-icon>people</mat-icon></div>
        <h3>{{ search ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado' }}</h3>
        <p>{{ search ? 'Tente buscar com outros termos.' : 'Adicione seu primeiro cliente para comecar.' }}</p>
      </div>

      <!-- Client Table -->
      <div class="table-wrapper bk-card" *ngIf="!loading && clients.length > 0">
        <table mat-table [dataSource]="clients">
          <ng-container matColumnDef="avatar">
            <th mat-header-cell *matHeaderCellDef style="width:56px;"></th>
            <td mat-cell *matCellDef="let c">
              <app-avatar [name]="c.name" [size]="36"></app-avatar>
            </td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nome</th>
            <td mat-cell *matCellDef="let c">
              <strong class="cell-name">{{ c.name }}</strong>
            </td>
          </ng-container>

          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let c">
              <span class="cell-secondary">{{ c.email }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="phone">
            <th mat-header-cell *matHeaderCellDef>Telefone</th>
            <td mat-cell *matCellDef="let c">
              <span class="cell-secondary">{{ c.phone }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let c">
              <span class="status-pill" [class.active]="c.isActive">
                {{ c.isActive ? 'Ativo' : 'Inativo' }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef style="width:100px;"></th>
            <td mat-cell *matCellDef="let c">
              <div class="row-actions">
                <button class="action-btn" matTooltip="Editar" (click)="editClient(c)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button class="action-btn delete" matTooltip="Excluir" (click)="deleteClient(c)">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns" class="table-row"></tr>
        </table>

        <mat-paginator
          [length]="totalCount"
          [pageSize]="pageSize"
          [pageIndex]="currentPage - 1"
          [pageSizeOptions]="[10, 25, 50]"
          (page)="onPageChange($event)"
          showFirstLastButtons>
        </mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .page-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .page-top h1 { font-size: 28px; font-weight: 700; color: var(--text-primary); margin: 0; }
    .page-top p { font-size: 14px; color: var(--text-secondary); margin: 4px 0 0; }

    /* Search */
    .search-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 20px;
      margin-bottom: 24px;
    }
    .search-bar mat-icon {
      color: var(--text-secondary);
      font-size: 22px;
    }
    .search-bar input {
      border: none;
      outline: none;
      font-size: 15px;
      flex: 1;
      background: transparent;
      color: var(--text-primary);
      font-family: inherit;
    }
    .search-bar input::placeholder { color: var(--text-tertiary); }
    .clear-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-secondary);
      padding: 4px;
      display: flex;
      border-radius: 50%;
      transition: background 0.2s;
    }
    .clear-btn:hover { background: var(--bg-secondary); }
    .clear-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }

    /* Loading */
    .loading-list { display: flex; flex-direction: column; gap: 12px; }
    .skeleton-row {
      display: flex; align-items: center; gap: 16px;
      background: var(--card-bg); border-radius: 12px;
      padding: 16px 20px; box-shadow: var(--card-shadow);
    }
    .sk-circle {
      width: 36px; height: 36px; border-radius: 50%;
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%; animation: shimmer 1.5s infinite;
    }
    .sk-content { flex: 1; }
    .sk-line {
      background: linear-gradient(90deg, var(--skeleton-base) 25%, var(--skeleton-shine) 50%, var(--skeleton-base) 75%);
      background-size: 200%; animation: shimmer 1.5s infinite; border-radius: 6px;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* Empty */
    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      padding: 64px 24px; text-align: center;
    }
    .empty-icon {
      width: 80px; height: 80px; border-radius: 50%;
      background: var(--bg-secondary);
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 16px;
    }
    .empty-icon mat-icon { font-size: 40px; width: 40px; height: 40px; color: var(--text-tertiary); }
    .empty-state h3 { font-size: 18px; font-weight: 600; color: var(--text-primary); margin: 0 0 8px; }
    .empty-state p { font-size: 14px; color: var(--text-secondary); margin: 0; }

    /* Table */
    .table-wrapper { overflow: hidden; }
    table { width: 100%; }
    .mat-mdc-header-cell {
      font-weight: 600 !important;
      font-size: 13px !important;
      color: var(--text-secondary) !important;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .mat-mdc-cell {
      padding: 12px 16px !important;
      border-bottom-color: var(--border-color) !important;
    }
    .table-row {
      transition: background 0.15s ease;
    }
    .table-row:hover {
      background: var(--bg-secondary) !important;
    }
    .cell-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .cell-secondary {
      font-size: 14px;
      color: var(--text-secondary);
    }
    .status-pill {
      font-size: 12px;
      font-weight: 500;
      padding: 4px 10px;
      border-radius: 12px;
      background: rgba(255, 56, 92, 0.08);
      color: var(--danger);
    }
    .status-pill.active {
      background: rgba(0, 166, 153, 0.08);
      color: var(--success);
    }
    .row-actions { display: flex; gap: 4px; }
    .action-btn {
      width: 32px; height: 32px;
      border-radius: 8px; border: none;
      background: transparent; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--text-secondary);
      transition: all 0.2s;
    }
    .action-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .action-btn:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .action-btn.delete:hover { background: rgba(255, 56, 92, 0.08); color: var(--danger); }

    @media (max-width: 768px) {
      .mat-column-email, .mat-column-status { display: none !important; }
    }
  `]
})
export class ClientesComponent implements OnInit, OnDestroy {
  clients: Client[] = [];
  loading = true;
  search = '';
  displayedColumns = ['avatar', 'name', 'email', 'phone', 'status', 'actions'];
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  private destroy$ = new Subject<void>();
  private search$ = new Subject<string>();

  constructor(
    private clientService: ClientService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.search$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.search = term;
      this.currentPage = 1;
      this.loadClients();
    });

    this.loadClients();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearchChange(value: string): void {
    this.search$.next(value);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadClients();
  }

  loadClients(): void {
    this.loading = true;
    this.clientService.getAll(this.search || undefined, this.currentPage, this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: r => {
          this.clients = r.items;
          this.totalCount = r.totalCount;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.snackBar.open('Erro ao carregar clientes', 'OK', { duration: 3000 });
        }
      });
  }

  addClient(): void {
    const ref = this.dialog.open(ClientEditDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: { client: { id: 0, name: '', email: '', phone: '', isActive: true }, isNew: true }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((result: Client | null) => {
      if (result) {
        this.clientService.create({ name: result.name, email: result.email, phone: result.phone })
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.snackBar.open('Cliente criado com sucesso', 'OK', { duration: 2000 });
              this.loadClients();
            },
            error: (e: any) => {
              this.snackBar.open(e.error?.error || 'Erro ao criar cliente', 'OK', { duration: 3000 });
            }
          });
      }
    });
  }

  editClient(client: Client): void {
    const ref = this.dialog.open(ClientEditDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: { client: { ...client } }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((result: Client | null) => {
      if (result) {
        this.clientService.update(result.id, { name: result.name, email: result.email, phone: result.phone })
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.snackBar.open('Cliente atualizado com sucesso', 'OK', { duration: 2000 });
              this.loadClients();
            },
            error: (e: any) => {
              this.snackBar.open(e.error?.error || 'Erro ao atualizar cliente', 'OK', { duration: 3000 });
            }
          });
      }
    });
  }

  deleteClient(client: Client): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      panelClass: 'bk-dialog',
      data: {
        title: 'Excluir Cliente',
        message: `Deseja realmente excluir o cliente "${client.name}"? Esta acao nao pode ser desfeita.`,
        confirmText: 'Excluir',
        isDestructive: true
      }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((r: any) => {
      if (r?.confirmed) {
        this.clientService.delete(client.id).pipe(takeUntil(this.destroy$)).subscribe({
          next: () => {
            this.snackBar.open('Cliente excluido com sucesso', 'OK', { duration: 2000 });
            this.loadClients();
          },
          error: (e: any) => {
            this.snackBar.open(e.error?.error || 'Erro ao excluir cliente', 'OK', { duration: 3000 });
          }
        });
      }
    });
  }
}
