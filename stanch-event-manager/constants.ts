
import { EventDoc, AttendeeDoc } from './types';

export const INITIAL_EVENTS: EventDoc[] = [
  {
    name: "EV-001",
    title: "Tech Summit 2024",
    description: "Annual gathering of tech enthusiasts and innovators.",
    date: "2024-11-20",
    location: "San Francisco, CA",
    capacity: 500,
    ticketPrice: 150
  },
  {
    name: "EV-002",
    title: "Marketing Workshop",
    description: "Deep dive into digital marketing strategies.",
    date: "2024-12-05",
    location: "New York, NY",
    capacity: 100,
    ticketPrice: 75
  }
];

export const INITIAL_ATTENDEES: AttendeeDoc[] = [
  {
    name: "ATT-001",
    fullName: "John Doe",
    email: "john@example.com",
    event: "EV-001",
    registrationDate: "2024-10-01"
  }
];
