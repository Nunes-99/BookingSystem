import { Injectable, OnDestroy } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { Appointment } from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class SignalRService implements OnDestroy {
  private hub!: HubConnection;
  private status$ = new BehaviorSubject<'connected' | 'disconnected' | 'reconnecting'>('disconnected');
  private appointmentUpdated$ = new Subject<Appointment>();

  start(): void {
    if (this.hub) return;

    const token = localStorage.getItem('access_token');

    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.apiUrl.replace('/api', '')}/hubs/appointments`, {
        accessTokenFactory: () => token || ''
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .build();

    this.hub.onreconnecting(() => this.status$.next('reconnecting'));
    this.hub.onreconnected(() => this.status$.next('connected'));
    this.hub.onclose(() => this.status$.next('disconnected'));

    this.hub.on('AppointmentUpdated', (data: Appointment) => {
      this.appointmentUpdated$.next(data);
    });

    this.hub.start().then(() => this.status$.next('connected'));
  }

  joinDateGroup(date: string): void { this.hub?.invoke('JoinDateGroup', date); }
  leaveDateGroup(date: string): void { this.hub?.invoke('LeaveDateGroup', date); }

  onAppointmentUpdated(): Observable<Appointment> {
    return this.appointmentUpdated$.asObservable();
  }

  getConnectionStatus(): Observable<string> { return this.status$.asObservable(); }

  stop(): void {
    if (this.hub) {
      this.hub.stop();
    }
  }

  ngOnDestroy(): void {
    this.appointmentUpdated$.complete();
    this.status$.complete();
    this.stop();
  }
}
