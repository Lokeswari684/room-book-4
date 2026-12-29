import { createStore } from "@/lib/store";

export interface Room {
  id: string;
  name: string;
  capacity: number;
  location: string;
  amenities: string[];
  active: boolean;
}

export interface Booking {
  id: string;
  roomId: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm, 24-hour */
  start: string;
  /** HH:mm, 24-hour, after start */
  end: string;
  attendees: number;
  bookedByName: string;
  bookedByEmail: string;
  status: "active" | "cancelled";
}

export interface SlotRequest {
  date: string;
  start: string;
  end: string;
  attendees: number;
}

export const rooms = createStore<Room[]>("rooms", () => [
  { id: "r1", name: "Aurora", capacity: 4, location: "Floor 1, East", amenities: ["Whiteboard", "TV screen"], active: true },
  { id: "r2", name: "Birch", capacity: 6, location: "Floor 1, West", amenities: ["Whiteboard", "Video conferencing"], active: true },
  { id: "r3", name: "Cedar", capacity: 10, location: "Floor 2, East", amenities: ["Projector", "Whiteboard", "Video conferencing"], active: true },
  { id: "r4", name: "Dune", capacity: 2, location: "Floor 2, West", amenities: ["TV screen"], active: true },
  { id: "r5", name: "Elm", capacity: 8, location: "Floor 3, North", amenities: ["Projector", "Video conferencing"], active: true },
  { id: "r6", name: "Fern", capacity: 12, location: "Floor 3, South", amenities: ["Projector", "Whiteboard", "Video conferencing", "Catering table"], active: true },
  { id: "r7", name: "Glen", capacity: 4, location: "Floor 1, East", amenities: ["Whiteboard"], active: true },
  { id: "r8", name: "Harbor", capacity: 20, location: "Ground floor, Hall", amenities: ["Projector", "Stage lighting", "Video conferencing"], active: true },
  { id: "r9", name: "Iris", capacity: 6, location: "Floor 2, Centre", amenities: ["TV screen", "Whiteboard"], active: true },
  { id: "r10", name: "Juniper", capacity: 8, location: "Floor 3, North", amenities: ["Projector"], active: false },
]);

export const bookings = createStore<Booking[]>("bookings", () => [
  { id: "b1", roomId: "r3", title: "Quarterly planning", date: "2025-06-02", start: "09:00", end: "10:30", attendees: 8, bookedByName: "Priya Shah", bookedByEmail: "priya.shah@example.com", status: "active" },
  { id: "b2", roomId: "r1", title: "Design review", date: "2025-06-02", start: "11:00", end: "12:00", attendees: 4, bookedByName: "Tom Becker", bookedByEmail: "tom.becker@example.com", status: "active" },
  { id: "b3", roomId: "r6", title: "Client onboarding", date: "2025-06-02", start: "14:00", end: "15:30", attendees: 10, bookedByName: "Lena Ortiz", bookedByEmail: "lena.ortiz@example.com", status: "active" },
  { id: "b4", roomId: "r2", title: "Sprint retro", date: "2025-06-03", start: "10:00", end: "11:00", attendees: 5, bookedByName: "Sam Okafor", bookedByEmail: "sam.okafor@example.com", status: "active" },
  { id: "b5", roomId: "r8", title: "All-hands", date: "2025-06-03", start: "13:00", end: "14:00", attendees: 16, bookedByName: "Priya Shah", bookedByEmail: "priya.shah@example.com", status: "active" },
  { id: "b6", roomId: "r4", title: "1:1 with Tom", date: "2025-06-04", start: "09:30", end: "10:00", attendees: 2, bookedByName: "Lena Ortiz", bookedByEmail: "lena.ortiz@example.com", status: "active" },
  { id: "b7", roomId: "r5", title: "Vendor demo", date: "2025-06-04", start: "15:00", end: "16:00", attendees: 6, bookedByName: "Tom Becker", bookedByEmail: "tom.becker@example.com", status: "active" },
  { id: "b8", roomId: "r9", title: "Hiring panel", date: "2025-06-05", start: "11:00", end: "12:30", attendees: 4, bookedByName: "Sam Okafor", bookedByEmail: "sam.okafor@example.com", status: "active" },
  { id: "b9", roomId: "r7", title: "Budget check-in", date: "2025-06-05", start: "09:00", end: "09:45", attendees: 3, bookedByName: "Priya Shah", bookedByEmail: "priya.shah@example.com", status: "cancelled" },
  { id: "b10", roomId: "r3", title: "Product roadmap", date: "2025-06-06", start: "10:00", end: "11:30", attendees: 7, bookedByName: "Lena Ortiz", bookedByEmail: "lena.ortiz@example.com", status: "active" },
]);

/** The sample admin account. Anyone who signs in with this email is an admin. */
export const sampleAdmin = { name: "Alex Morgan", email: "alex.morgan@example.com" };

export function roleForEmail(email: string): "admin" | "team" {
  return email.toLowerCase() === sampleAdmin.email ? "admin" : "team";
}

/** Minutes after midnight for an HH:mm time. */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** True when the end time is after the start time. */
export function isValidWindow(start: string, end: string): boolean {
  return toMinutes(end) > toMinutes(start);
}

/** True when two times on the same day overlap. Touching ends do not overlap. */
export function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return toMinutes(aStart) < toMinutes(bEnd) && toMinutes(bStart) < toMinutes(aEnd);
}

/** True when the room has no active booking that overlaps the requested slot. */
export function isRoomFree(
  roomId: string,
  slot: Pick<SlotRequest, "date" | "start" | "end">,
  allBookings: Booking[],
  ignoreBookingId?: string,
): boolean {
  return !allBookings.some(
    (b) =>
      b.id !== ignoreBookingId &&
      b.status === "active" &&
      b.roomId === roomId &&
      b.date === slot.date &&
      timesOverlap(slot.start, slot.end, b.start, b.end),
  );
}

/** True when the room can seat the given number of attendees. */
export function fitsCapacity(room: Room, attendees: number): boolean {
  return attendees <= room.capacity;
}

/** Active rooms with enough capacity and no overlapping booking for the slot. */
export function findAvailableRooms(
  allRooms: Room[],
  allBookings: Booking[],
  request: SlotRequest,
): Room[] {
  return allRooms.filter(
    (room) =>
      room.active &&
      fitsCapacity(room, request.attendees) &&
      isRoomFree(room.id, request, allBookings),
  );
}
