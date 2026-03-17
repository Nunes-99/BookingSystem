import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ClientService } from '../../core/services/client.service';
import { Client } from '../../core/models/client.model';
@Component({
  selector: 'app-clientes', standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSnackBarModule, PageHeaderComponent, AvatarComponent, LoadingSkeletonComponent, EmptyStateComponent],
  template: `
    <app-page-header title="Clientes">
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Buscar</mat-label><input matInput [(ngModel)]="search" (keyup.enter)="loadClients()"><mat-icon matPrefix>search</mat-icon>
      </mat-form-field>
    </app-page-header>
    <app-loading-skeleton *ngIf="loading" [rows]="3" type="table"></app-loading-skeleton>
    <app-empty-state *ngIf="!loading && clients.length===0" icon="people" title="Nenhum cliente encontrado"></app-empty-state>
    <div class="table-container" *ngIf="!loading && clients.length>0">
      <table mat-table [dataSource]="clients">
        <ng-container matColumnDef="avatar"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let c"><app-avatar [name]="c.name" [size]="32"></app-avatar></td></ng-container>
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Nome</th><td mat-cell *matCellDef="let c">{{c.name}}</td></ng-container>
        <ng-container matColumnDef="email"><th mat-header-cell *matHeaderCellDef>Email</th><td mat-cell *matCellDef="let c">{{c.email}}</td></ng-container>
        <ng-container matColumnDef="phone"><th mat-header-cell *matHeaderCellDef>Telefone</th><td mat-cell *matCellDef="let c">{{c.phone}}</td></ng-container>
        <tr mat-header-row *matHeaderRowDef="['avatar','name','email','phone']"></tr>
        <tr mat-row *matRowDef="let row; columns:['avatar','name','email','phone']"></tr>
      </table>
    </div>
  `,
  styles: [`.search-field{width:250px}.table-container{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)}table{width:100%}`]
})
export class ClientesComponent implements OnInit {
  clients: Client[] = []; loading = true; search = '';
  constructor(private clientService: ClientService) {}
  ngOnInit(): void { this.loadClients(); }
  loadClients(): void { this.loading = true; this.clientService.getAll(this.search||undefined,1,50).subscribe({ next: r => { this.clients = r.items; this.loading = false; }, error: () => this.loading = false }); }
}
