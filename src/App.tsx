import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CalendarDays, DoorOpen, ListChecks, Settings } from "lucide-react";
import { RequireSignIn, signOut, useUser, type User } from "@/lib/auth";
import SignIn from "./pages/SignIn";
import Rooms from "./pages/Rooms";
import ManageRooms from "./pages/ManageRooms";
import AllBookings from "./pages/AllBookings";
import MyBookings from "./pages/MyBookings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const teamNav: NavItem[] = [
  { label: "Rooms", href: "/rooms", icon: DoorOpen },
  { label: "My bookings", href: "/my-bookings", icon: ListChecks },
];

const adminNav: NavItem[] = [
  ...teamNav,
  { label: "Manage rooms", href: "/manage-rooms", icon: Settings },
  { label: "All bookings", href: "/all-bookings", icon: CalendarDays },
];

function RequireAdmin({ user, children }: { user: User; children: ReactNode }) {
  if (user.role !== "admin") return <Navigate to="/rooms" replace />;
  return <>{children}</>;
}

function Signed() {
  const user = useUser();
  if (!user) return null;
  const isAdmin = user.role === "admin";

  return (
    <AppShell
      appName="RoomBook 4"
      nav={isAdmin ? adminNav : teamNav}
      topBar={
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">{user.name}</span>
          <Button variant="outline" size="sm" onClick={signOut}>
            Sign out
          </Button>
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Navigate to="/rooms" replace />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route
          path="/manage-rooms"
          element={
            <RequireAdmin user={user}>
              <ManageRooms />
            </RequireAdmin>
          }
        />
        <Route
          path="/all-bookings"
          element={
            <RequireAdmin user={user}>
              <AllBookings />
            </RequireAdmin>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<SignIn />} />
          <Route
            path="/*"
            element={
              <RequireSignIn>
                <Signed />
              </RequireSignIn>
            }
          />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
