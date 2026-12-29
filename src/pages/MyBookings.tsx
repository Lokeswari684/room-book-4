import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUser } from "@/lib/auth";
import { bookings, rooms, type Booking } from "@/lib/bookingStore";

function byStart(a: Booking, b: Booking): number {
  return `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`);
}

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function MyBookings() {
  const user = useUser();
  const all = bookings.use();
  const allRooms = rooms.use();
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const email = user?.email?.toLowerCase() ?? "";
  const today = todayIso();
  const mine = all.filter(
    (b) => b.status === "active" && b.bookedByEmail.toLowerCase() === email,
  );
  const upcoming = mine.filter((b) => b.date >= today).sort(byStart);
  const past = mine.filter((b) => b.date < today).sort(byStart).reverse();
  const list = [...upcoming, ...past];

  function roomName(roomId: string): string {
    return allRooms.find((room) => room.id === roomId)?.name ?? "";
  }

  function confirmCancel() {
    if (!toCancel) return;
    bookings.set((current) =>
      current.map((b) => (b.id === toCancel.id ? { ...b, status: "cancelled" } : b)),
    );
    toast.success(`Cancelled ${toCancel.title}.`);
    setToCancel(null);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold">My bookings</h1>
        <p className="text-sm text-muted-foreground">Your meetings, upcoming first.</p>
      </div>

      {list.length === 0 ? (
        <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          You have no bookings yet.
        </p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Attendees</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.title}</TableCell>
                  <TableCell>{roomName(booking.roomId)}</TableCell>
                  <TableCell>{booking.date}</TableCell>
                  <TableCell>
                    {booking.start} – {booking.end}
                  </TableCell>
                  <TableCell>{booking.attendees}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setToCancel(booking)}>
                      Cancel
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog open={toCancel !== null} onOpenChange={(open) => !open && setToCancel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {toCancel ? `${toCancel.title} in ${roomName(toCancel.roomId)} will be cancelled.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction onClick={confirmCancel}>Yes, cancel</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
