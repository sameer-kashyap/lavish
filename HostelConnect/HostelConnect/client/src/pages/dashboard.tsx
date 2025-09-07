import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();
  
  const { data: todayMenu, isLoading: menuLoading } = useQuery({
    queryKey: ["/api/food-menu/today"],
  });

  const { data: room, isLoading: roomLoading } = useQuery({
    queryKey: ["/api/room", user?.roomId],
    enabled: !!user?.roomId,
  });

  if (!user) return null;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, <span data-testid="text-user-name">{user.name}</span>!
        </h1>
        <p className="text-muted-foreground mt-1">Here's your hostel overview for today</p>
      </div>

      {/* Quick Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Room Number</p>
                {roomLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold text-foreground" data-testid="text-room-number">
                    {(room as any)?.roomNumber || "Not Assigned"}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <i className="fas fa-door-open text-primary text-xl"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rent Status</p>
                <p className="text-2xl font-bold text-accent" data-testid="text-rent-status">Paid</p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                <i className="fas fa-check-circle text-accent text-xl"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Monthly Fee</p>
                {roomLoading ? (
                  <Skeleton className="h-8 w-20 mt-1" />
                ) : (
                  <p className="text-2xl font-bold text-foreground" data-testid="text-monthly-fee">
                    ₹{(room as any)?.monthlyFee || "0"}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <i className="fas fa-rupee-sign text-primary text-xl"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Menu and Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <i className="fas fa-utensils text-primary mr-2"></i>
              Today's Menu
            </h3>
            {menuLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : todayMenu ? (
              <div className="space-y-3" data-testid="container-todays-menu">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="font-medium">Breakfast (8:00-9:00 AM)</span>
                  <span className="text-muted-foreground">{(todayMenu as any).breakfast}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="font-medium">Lunch (12:00-2:00 PM)</span>
                  <span className="text-muted-foreground">{(todayMenu as any).lunch}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="font-medium">Dinner (8:00-9:00 PM)</span>
                  <span className="text-muted-foreground">{(todayMenu as any).dinner}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No menu available for today</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <i className="fas fa-bell text-primary mr-2"></i>
              Notifications
            </h3>
            <div className="space-y-3" data-testid="container-notifications">
              <div className="p-3 bg-muted rounded-md">
                <p className="text-sm font-medium">Welcome to bedd.in</p>
                <p className="text-xs text-muted-foreground">Complete your profile to get started</p>
              </div>
              <div className="p-3 bg-accent/10 rounded-md">
                <p className="text-sm font-medium">Room Assignment</p>
                <p className="text-xs text-muted-foreground">Your room details are available in Room Details section</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
