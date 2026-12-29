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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { rooms, type Room } from "@/lib/bookingStore";

interface RoomDialogProps {
  room?: Room;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  capacity?: string;
}

function RoomDialog({ room, onClose }: RoomDialogProps) {
  const [name, setName] = useState(room?.name ?? "");
  const [capacity, setCapacity] = useState(room ? String(room.capacity) : "");
  const [location, setLocation] = useState(room?.location ?? "");
  const [amenities, setAmenities] = useState(room?.amenities.join(", ") ?? "");
  const [errors, setErrors] = useState<FormErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const seats = Number(capacity);
    const next: FormErrors = {};
    if (!trimmedName) next.name = "Enter a room name.";
    if (!Number.isInteger(seats) || seats < 1) next.capacity = "Capacity must be 1 or more.";
    setErrors(next);
    if (next.name || next.capacity) return;

    const details = {
      name: trimmedName,
      capacity: seats,
      location: location.trim(),
      amenities: amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    if (room) {
      rooms.set((all) => all.map((r) => (r.id === room.id ? { ...r, ...details } : r)));
      toast.success(`${trimmedName} is updated.`);
    } else {
      rooms.set((all) => [...all, { id: `r${Date.now()}`, ...details, active: true }]);
      toast.success(`${trimmedName} is added.`);
    }
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{room ? `Edit ${room.name}` : "Add room"}</DialogTitle>
          <DialogDescription>Rooms you add are open for booking straight away.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="room-name">Name</Label>
            <Input
              id="room-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? <p className="text-sm text-destructive">{errors.name}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-capacity">Capacity</Label>
            <Input
              id="room-capacity"
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              aria-invalid={Boolean(errors.capacity)}
            />
            {errors.capacity ? (
              <p className="text-sm text-destructive">{errors.capacity}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-location">Location</Label>
            <Input id="room-location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-amenities">Amenities</Label>
            <Input
              id="room-amenities"
              placeholder="Projector, Whiteboard"
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save room</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ManageRooms() {
  const all = rooms.use();
  const [dialog, setDialog] = useState<{ room?: Room } | null>(null);

  function deactivate(room: Room) {
    rooms.set((current) => current.map((r) => (r.id === room.id ? { ...r, active: false } : r)));
    toast.success(`${room.name} is deactivated.`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Manage rooms</h1>
          <p className="text-sm text-muted-foreground">Add, edit and deactivate meeting rooms.</p>
        </div>
        <Button onClick={() => setDialog({})}>Add room</Button>
      </div>

      {all.length === 0 ? (
        <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          No rooms yet. Add the first room to get started.
        </p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {all.map((room) => (
                <TableRow key={room.id}>
                  <TableCell className="font-medium">{room.name}</TableCell>
                  <TableCell>{room.capacity}</TableCell>
                  <TableCell>{room.location}</TableCell>
                  <TableCell>
                    <Badge variant={room.active ? "default" : "secondary"}>
                      {room.active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDialog({ room })}>
                        Edit
                      </Button>
                      {room.active ? (
                        <Button variant="outline" size="sm" onClick={() => deactivate(room)}>
                          Deactivate
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {dialog ? (
        <RoomDialog
          key={dialog.room?.id ?? "new"}
          room={dialog.room}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
}
