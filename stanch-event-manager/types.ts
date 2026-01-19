
export interface EventDoc {
  name: string; // Frappe unique name
  title: string;
  description: string;
  date: string;
  location: string;
  capacity: number;
  ticketPrice: number;
}

export interface AttendeeDoc {
  name: string;
  fullName: string;
  email: string;
  event: string; // Link to Event name
  registrationDate: string;
}

export interface TicketSaleDoc {
  name: string;
  event: string;
  attendee: string;
  amount: number;
  saleDate: string;
}

export type ViewType = 'dashboard' | 'events' | 'attendees' | 'import' | 'reports';

export interface DashboardStats {
  totalEvents: number;
  totalAttendees: number;
  totalRevenue: number;
  ticketsSold: number;
}
