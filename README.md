# Booking System — Angular 17 + .NET 8 + SignalR

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular) ![.NET](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet) ![SignalR](https://img.shields.io/badge/SignalR-Real--time-512BD4) ![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?logo=microsoftsqlserver)

A real-time appointment booking system with SignalR live updates, slot calculator, and multi-step booking wizard.

## Features

- **Real-time Updates** — SignalR WebSocket with auto-reconnect
- **Daily Agenda** — navigate by day, status badges, quick actions
- **3-Step Booking Wizard** — professional > date/slot > client/confirm
- **Slot Calculator** — respects schedule, avoids conflicts, last slot = endTime - duration
- **Client Management** — search, CRUD, appointment history
- **Professional Schedules** — configurable per day of week
- **Connection Status** — live indicator in sidebar

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Angular 17 (standalone) + Angular Material |
| **Backend** | .NET 8 Web API + SignalR + Clean Architecture |
| **ORM/Query** | EF Core (write) + Dapper (read) |
| **Real-time** | SignalR (WebSocket with groups by date) |
| **Database** | SQL Server |

## Architecture

Clean Architecture with **SlotCalculatorService** as the core business service. SignalR Hub groups clients by appointment date — when an appointment is created or status changed, all clients viewing that date receive the update in real-time.

## Getting Started

```bash
# Backend
cd BookingSystem
dotnet run --project BookingSystem.API
# API runs at http://localhost:5201

# Frontend
cd BookingSystem/client
npm install
ng serve
# App runs at http://localhost:4200
```

> Requires SQL Server. Seed: 3 professionals + schedules + 5 services + 20 appointments.

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/appointments?date=&profId=&status=` | List appointments |
| GET | `/api/appointments/today` | Today's appointments |
| POST | `/api/appointments` | Create (+ SignalR) |
| PUT | `/api/appointments/{id}/status` | Update status (+ SignalR) |
| GET | `/api/clients?search=&page=&pageSize=` | List clients |
| GET | `/api/clients/{id}` | Client detail + history |
| POST | `/api/clients` | Create client |
| PUT | `/api/clients/{id}` | Update client |
| DELETE | `/api/clients/{id}` | Deactivate client |
| GET | `/api/professionals` | List with schedules |
| GET | `/api/professionals/{id}/available-slots?date=&serviceId=` | Available slots |
| POST | `/api/professionals` | Create professional |
| PUT | `/api/professionals/{id}/schedule` | Update schedule |
| GET | `/api/services` | List services |
| POST | `/api/services` | Create service |
| PUT | `/api/services/{id}` | Update service |

## SignalR

Hub endpoint: `/hubs/appointments`

| Event | Direction | Description |
|-------|-----------|-------------|
| `JoinDateGroup(date)` | Client → Server | Subscribe to date updates |
| `LeaveDateGroup(date)` | Client → Server | Unsubscribe |
| `AppointmentUpdated` | Server → Client | Appointment created/updated |

## Author

**Vitor Nunes** — Fullstack Developer
[LinkedIn](https://linkedin.com/in/vitor-nunes-480442135)
