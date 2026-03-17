export interface Appointment {
  id: number; clientId: number; clientName: string;
  professionalId: number; professionalName: string; professionalColor: string;
  serviceId: number; serviceName: string; durationMinutes: number; price: number;
  startDateTime: string; endDateTime: string; status: string; notes?: string; cancelReason?: string;
}
export interface TimeSlot { startTime: string; endTime: string; isAvailable: boolean; }
