import { useAuth } from "@/hooks/use-auth";

interface MobileNavProps {
  onMenuToggle: () => void;
}

export function MobileNav({ onMenuToggle }: MobileNavProps) {
  const { user } = useAuth();

  return (
    <div className="lg:hidden bg-card border-b border-border p-4 flex justify-between items-center">
      <div className="flex items-center space-x-3">
        <button 
          onClick={onMenuToggle}
          className="p-2 rounded-md hover:bg-muted transition-colors"
          data-testid="button-mobile-menu"
        >
          <i className="fas fa-bars text-lg"></i>
        </button>
        <div className="font-bold text-xl text-primary">bedd.in</div>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-muted-foreground hidden sm:block">
          {user?.name}
        </span>
        <button className="p-2 rounded-md hover:bg-muted transition-colors">
          <i className="fas fa-user-circle text-xl text-muted-foreground"></i>
        </button>
      </div>
    </div>
  );
}
