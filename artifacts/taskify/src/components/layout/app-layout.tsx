import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useClerk } from "@clerk/react";
import { 
  LayoutDashboard, 
  CheckSquare, 
  Trash2, 
  User, 
  LogOut,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <DesktopSidebar />
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        <MobileHeader />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="mx-auto max-w-5xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Trash", href: "/trash", icon: Trash2 },
  { name: "Profile", href: "/profile", icon: User },
];

function DesktopSidebar() {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card">
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <img src={`${basePath}/logo.svg`} alt="Taskify Logo" className="w-8 h-8 rounded-lg" />
          <span className="font-semibold text-xl text-primary">Taskify</span>
        </Link>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.startsWith(item.href);
          return (
            <Link key={item.name} href={item.href}>
              <span className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                isActive 
                  ? "bg-primary text-primary-foreground font-medium" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}>
                <item.icon className="w-5 h-5" />
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <Button 
          variant="ghost" 
          className="w-full justify-start text-muted-foreground hover:text-foreground"
          onClick={() => signOut({ redirectUrl: basePath || "/" })}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}

function MobileHeader() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const { signOut } = useClerk();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card">
      <Link href="/dashboard" className="flex items-center gap-2">
        <img src={`${basePath}/logo.svg`} alt="Taskify Logo" className="w-6 h-6 rounded-md" />
        <span className="font-semibold text-lg text-primary">Taskify</span>
      </Link>
      
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="-mr-2">
            <Menu className="w-5 h-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex flex-col h-full bg-card">
            <div className="p-6 flex items-center justify-between">
              <span className="font-semibold text-xl text-primary flex items-center gap-2">
                <img src={`${basePath}/logo.svg`} alt="Taskify Logo" className="w-6 h-6 rounded-md" />
                Taskify
              </span>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="-mr-2">
                <X className="w-5 h-5" />
              </Button>
            </div>
            <nav className="flex-1 px-4 space-y-1">
              {navItems.map((item) => {
                const isActive = location.startsWith(item.href);
                return (
                  <Link key={item.name} href={item.href} onClick={() => setOpen(false)}>
                    <span className={`flex items-center gap-3 px-3 py-3 rounded-md transition-colors ${
                      isActive 
                        ? "bg-primary text-primary-foreground font-medium" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}>
                      <item.icon className="w-5 h-5" />
                      {item.name}
                    </span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-border">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-muted-foreground hover:text-foreground"
                onClick={() => signOut({ redirectUrl: basePath || "/" })}
              >
                <LogOut className="w-5 h-5 mr-3" />
                Sign out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
