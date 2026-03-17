export interface Professional { id: number; name: string; email: string; phone: string; color: string; isActive: boolean; schedules: Schedule[]; }
export interface Schedule { dayOfWeek: number; startTime: string; endTime: string; isWorking: boolean; }
