import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  { name: "Dashboard", href: "/", icon: "fas fa-home" },
  { name: "Profile", href: "/profile", icon: "fas fa-user" },
  { name: "Room Details", href: "/room", icon: "fas fa-door-open" },
  { name: "Food Menu", href: "/food", icon: "fas fa-utensils" },
  { name: "Complaints", href: "/complaints", icon: "fas fa-exclamation-triangle" },
  { name: "Laundry", href: "/laundry", icon: "fas fa-tshirt" },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();

  const handleNavigation = (href: string) => {
    setLocation(href);
    onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={cn(
          "w-64 bg-card border-r border-border flex-shrink-0 transition-transform duration-300 ease-in-out",
          "fixed lg:relative z-40 h-full",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-bed text-primary-foreground text-sm"></i>
            </div>
            <div className="font-bold text-xl text-primary">bedd.in</div>
          </div>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {navigation.map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    "w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors",
                    location === item.href
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <i className={`${item.icon} w-5`}></i>
                  <span>{item.name}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-8 pt-4 border-t border-border">
            <button
              onClick={logout}
              className="flex items-center space-x-3 px-3 py-2 rounded-md text-destructive hover:bg-destructive/10 w-full text-left transition-colors"
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt w-5"></i>
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
