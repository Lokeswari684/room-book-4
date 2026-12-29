import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookings, rooms } from "@/lib/bookingStore";

const ALL_ROOMS = "all";

export default function AllBookings() {
  const all = bookings.use();
  const allRooms = rooms.use();
  const [roomId, setRoomId] = useState(ALL_ROOMS);
  const roomName = (id: string) => allRooms.find((room) => room.id === id)?.name ?? "Unknown room";
  const sorted = [...all]
    .filter((booking) => roomId === ALL_ROOMS || booking.roomId === roomId)
    .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`));

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold">All bookings</h1>
        <p className="text-sm text-muted-foreground">Every booking made by the team.</p>
      </div>

      <div className="max-w-xs space-y-2">
        <Label htmlFor="room-filter">Filter by room</Label>
        <Select value={roomId} onValueChange={setRoomId}>
          <SelectTrigger id="room-filter" aria-label="Filter by room">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_ROOMS}>All rooms</SelectItem>
            {allRooms.map((room) => (
              <SelectItem key={room.id} value={room.id}>
                {room.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {sorted.length === 0 ? (
        <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          {all.length === 0 ? "No bookings yet." : "No bookings for this room."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Attendees</TableHead>
                <TableHead>Booked by</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{roomName(booking.roomId)}</TableCell>
                  <TableCell>{booking.date}</TableCell>
                  <TableCell>{booking.start} – {booking.end}</TableCell>
                  <TableCell>{booking.title}</TableCell>
                  <TableCell>{booking.attendees}</TableCell>
                  <TableCell>{booking.bookedByName}</TableCell>
                  <TableCell>
                    <Badge variant={booking.status === "active" ? "default" : "secondary"}>
                      {booking.status === "active" ? "Active" : "Cancelled"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
