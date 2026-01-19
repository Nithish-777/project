
import { EventDoc, AttendeeDoc, TicketSaleDoc } from '../types';
import { INITIAL_EVENTS, INITIAL_ATTENDEES } from '../constants';

const KEYS = {
  EVENTS: 'stanch_events',
  ATTENDEES: 'stanch_attendees',
  SALES: 'stanch_sales'
};

export class DB {
  private static init() {
    if (!localStorage.getItem(KEYS.EVENTS)) {
      localStorage.setItem(KEYS.EVENTS, JSON.stringify(INITIAL_EVENTS));
    }
    if (!localStorage.getItem(KEYS.ATTENDEES)) {
      localStorage.setItem(KEYS.ATTENDEES, JSON.stringify(INITIAL_ATTENDEES));
    }
    if (!localStorage.getItem(KEYS.SALES)) {
      localStorage.setItem(KEYS.SALES, JSON.stringify([]));
    }
  }

  static getList<T>(key: string): T[] {
    this.init();
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  static saveList<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  static getEvents(): EventDoc[] {
    return this.getList<EventDoc>(KEYS.EVENTS);
  }

  static getAttendees(): AttendeeDoc[] {
    return this.getList<AttendeeDoc>(KEYS.ATTENDEES);
  }

  static addEvent(event: Omit<EventDoc, 'name'>): EventDoc {
    const list = this.getEvents();
    const newEvent = { ...event, name: `EV-${String(list.length + 1).padStart(3, '0')}` };
    list.push(newEvent);
    this.saveList(KEYS.EVENTS, list);
    return newEvent;
  }

  static updateEvent(name: string, updates: Partial<EventDoc>) {
    const list = this.getEvents();
    const index = list.findIndex(e => e.name === name);
    if (index !== -1) {
      list[index] = { ...list[index], ...updates };
      this.saveList(KEYS.EVENTS, list);
    }
  }

  static deleteEvent(name: string) {
    const list = this.getEvents().filter(e => e.name !== name);
    this.saveList(KEYS.EVENTS, list);
    // Cascade delete attendees (optional but logical)
    const attendees = this.getAttendees().filter(a => a.event !== name);
    this.saveList(KEYS.ATTENDEES, attendees);
  }

  static addAttendee(attendee: Omit<AttendeeDoc, 'name' | 'registrationDate'>): { success: boolean; message: string } {
    const events = this.getEvents();
    const targetEvent = events.find(e => e.name === attendee.event);
    
    if (!targetEvent) return { success: false, message: "Event not found." };

    const attendees = this.getAttendees();
    const currentCount = attendees.filter(a => a.event === attendee.event).length;

    if (currentCount >= targetEvent.capacity) {
      return { success: false, message: "Event capacity exceeded!" };
    }

    const newAttendee: AttendeeDoc = {
      ...attendee,
      name: `ATT-${String(attendees.length + 1).padStart(3, '0')}`,
      registrationDate: new Date().toISOString().split('T')[0]
    };
    
    attendees.push(newAttendee);
    this.saveList(KEYS.ATTENDEES, attendees);

    // Record a sale
    const sales = this.getList<TicketSaleDoc>(KEYS.SALES);
    sales.push({
      name: `SALE-${String(sales.length + 1).padStart(3, '0')}`,
      event: targetEvent.name,
      attendee: newAttendee.name,
      amount: targetEvent.ticketPrice,
      saleDate: newAttendee.registrationDate
    });
    this.saveList(KEYS.SALES, sales);

    return { success: true, message: "Attendee registered successfully!" };
  }
}
