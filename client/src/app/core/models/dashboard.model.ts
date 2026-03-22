export interface DashboardStats {
  todayAppointments: number;
  monthRevenue: number;
  occupancyRate: number;
  activeClients: number;
  todayAppointmentsChange?: number;
  monthRevenueChange?: number;
  occupancyRateChange?: number;
  activeClientsChange?: number;
}

export interface AppointmentsPerDay {
  date: string;
  count: number;
}

export interface TopService {
  serviceName: string;
  count: number;
}

export interface StatusDistribution {
  status: string;
  count: number;
}

export interface DashboardData {
  stats: DashboardStats;
  appointmentsPerDay: AppointmentsPerDay[];
  topServices: TopService[];
  statusDistribution: StatusDistribution[];
}
