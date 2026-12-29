import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import BookingDialog from "@/components/BookingForm";
import {
  bookings,
  findAvailableRooms,
  isValidWindow,
  rooms,
  type Room,
  type SlotRequest,
} from "@/lib/bookingStore";

interface SearchForm {
  date: string;
  start: string;
  end: string;
  attendees: string;
}

export default function Rooms() {
  const allRooms = rooms.use();
  const allBookings = bookings.use();
  const active = allRooms.filter((room) => room.active);

  const [query, setQuery] = useState("");
  const [form, setForm] = useState<SearchForm>({ date: "", start: "", end: "", attendees: "2" });
  const [searched, setSearched] = useState<SlotRequest | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [booking, setBooking] = useState<{ room: Room; slot: SlotRequest } | null>(null);

  const term = query.trim().toLowerCase();
  const visible = active.filter(
    (room) =>
      !term ||
      room.name.toLowerCase().includes(term) ||
      room.location.toLowerCase().includes(term),
  );
  const results = searched ? findAvailableRooms(active, allBookings, searched) : null;

  function checkAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const attendees = Number(form.attendees);
    let error: string | null = null;
    if (!form.date || !form.start || !form.end) {
      error = "Pick a date, start time and end time.";
    } else if (!isValidWindow(form.start, form.end)) {
      error = "The end time must be after the start time.";
    } else if (!Number.isInteger(attendees) || attendees < 1) {
      error = "Enter at least 1 attendee.";
    }
    setSearchError(error);
    setSearched(
      error ? null : { date: form.date, start: form.start, end: form.end, attendees },
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold">Rooms</h1>
        <p className="text-sm text-muted-foreground">Find a free room and book it.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Check availability</CardTitle>
          <CardDescription>Pick a time to see which rooms are free.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={checkAvailability} noValidate className="grid gap-4 sm:grid-cols-5">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="search-date">Date</Label>
              <Input
                id="search-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-start">Start time</Label>
              <Input
                id="search-start"
                type="time"
                value={form.start}
                onChange={(e) => setForm({ ...form, start: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-end">End time</Label>
              <Input
                id="search-end"
                type="time"
                value={form.end}
                onChange={(e) => setForm({ ...form, end: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-attendees">Attendees</Label>
              <Input
                id="search-attendees"
                type="number"
                min={1}
                value={form.attendees}
                onChange={(e) => setForm({ ...form, attendees: e.target.value })}
              />
            </div>
            <div className="sm:col-span-5">
              <Button type="submit">Check availability</Button>
            </div>
          </form>
          {searchError ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {searchError}
            </p>
          ) : null}

          {results && searched ? (
            <div data-testid="availability-results" className="mt-6 space-y-3">
              {results.length === 0 ? (
                <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
                  No rooms are available for this time.
                </p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead className="text-right">Book</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((room) => (
                        <TableRow key={room.id}>
                          <TableCell className="font-medium">{room.name}</TableCell>
                          <TableCell>{room.capacity}</TableCell>
                          <TableCell>{room.location}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => setBooking({ room, slot: searched })}
                            >
                              Book
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">All rooms</h2>
          <Input
            type="search"
            placeholder="Search by name or location"
            aria-label="Search rooms"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="sm:max-w-xs"
          />
        </div>
        {active.length === 0 ? (
          <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
            There are no active rooms right now.
          </p>
        ) : visible.length === 0 ? (
          <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
            No rooms match your search.
          </p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Amenities</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium">{room.name}</TableCell>
                    <TableCell>{room.capacity}</TableCell>
                    <TableCell>{room.location}</TableCell>
                    <TableCell>{room.amenities.join(", ")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {booking ? (
        <BookingDialog
          room={booking.room}
          slot={booking.slot}
          onClose={() => setBooking(null)}
        />
      ) : null}
    </div>
  );
}
