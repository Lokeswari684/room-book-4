import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/lib/auth";
import {
  bookings,
  fitsCapacity,
  isRoomFree,
  isValidWindow,
  type Room,
  type SlotRequest,
} from "@/lib/bookingStore";

interface BookingDialogProps {
  room: Room;
  slot: SlotRequest;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  attendees?: string;
  form?: string;
}

export default function BookingDialog({ room, slot, onClose }: BookingDialogProps) {
  const user = useUser();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(slot.date);
  const [start, setStart] = useState(slot.start);
  const [end, setEnd] = useState(slot.end);
  const [attendees, setAttendees] = useState(String(slot.attendees));
  const [errors, setErrors] = useState<FormErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const count = Number(attendees);
    const next: FormErrors = {};

    if (!trimmedTitle) next.title = "Enter a meeting title.";

    if (!date || !start || !end) {
      next.form = "Pick a date, start time and end time.";
    } else if (!isValidWindow(start, end)) {
      next.form = "The end time must be after the start time.";
    } else if (!Number.isInteger(count) || count < 1) {
      next.attendees = "Enter at least 1 attendee.";
    } else if (!fitsCapacity(room, count)) {
      next.form = `${room.name} is too small for ${count} people. It seats ${room.capacity}.`;
    } else if (!isRoomFree(room.id, { date, start, end }, bookings.get())) {
      next.form = "That time is already taken in this room.";
    }

    setErrors(next);
    if (next.title || next.attendees || next.form) return;

    bookings.set((all) => [
      ...all,
      {
        id: `b${Date.now()}`,
        roomId: room.id,
        title: trimmedTitle,
        date,
        start,
        end,
        attendees: count,
        bookedByName: user?.name ?? "",
        bookedByEmail: user?.email ?? "",
        status: "active",
      },
    ]);
    toast.success(`${room.name} is booked for ${trimmedTitle}.`);
    onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Book {room.name}</DialogTitle>
          <DialogDescription>
            Seats up to {room.capacity}. {room.location}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="book-title">Meeting title</Label>
            <Input
              id="book-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "book-title-error" : undefined}
            />
            {errors.title ? (
              <p id="book-title-error" className="text-sm text-destructive">
                {errors.title}
              </p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="book-date">Date</Label>
              <Input id="book-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="book-start">Start time</Label>
              <Input id="book-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="book-end">End time</Label>
              <Input id="book-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="book-attendees">Attendees</Label>
              <Input
                id="book-attendees"
                type="number"
                min={1}
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                aria-invalid={Boolean(errors.attendees)}
              />
              {errors.attendees ? (
                <p className="text-sm text-destructive">{errors.attendees}</p>
              ) : null}
            </div>
          </div>
          {errors.form ? (
            <p role="alert" className="text-sm text-destructive">
              {errors.form}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Book room</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
