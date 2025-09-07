import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileUpload } from "@/components/ui/file-upload";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Laundry() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [laundryData, setLaundryData] = useState({
    clothDetails: "",
  });
  const [searchPhone, setSearchPhone] = useState("");

  const { data: laundryRequests, isLoading } = useQuery({
    queryKey: ["/api/laundry"],
  });

  const laundryMutation = useMutation({
    mutationFn: async ({ clothDetails, file }: { clothDetails: string; file?: File }) => {
      const formData = new FormData();
      formData.append("clothDetails", clothDetails);
      if (file) {
        formData.append("clothImage", file);
      }
      
      const response = await fetch("/api/laundry", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Laundry request submission failed");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/laundry"] });
      toast({
        title: "Request submitted",
        description: "Your laundry request has been submitted successfully.",
      });
      setLaundryData({ clothDetails: "" });
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Failed to submit laundry request",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!laundryData.clothDetails.trim()) {
      toast({
        title: "Missing information",
        description: "Please describe the clothes you want to wash.",
        variant: "destructive",
      });
      return;
    }
    laundryMutation.mutate({ clothDetails: laundryData.clothDetails });
  };

  const handleFileUpload = (file: File) => {
    if (!laundryData.clothDetails.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in cloth details before uploading image.",
        variant: "destructive",
      });
      return;
    }
    laundryMutation.mutate({ clothDetails: laundryData.clothDetails, file });
  };

  const filteredRequests = (laundryRequests as any)?.filter((request: any) =>
    !searchPhone || user?.phone?.includes(searchPhone)
  ) || [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Laundry Management</h1>
        <p className="text-muted-foreground mt-1">Submit laundry requests and track history</p>
      </div>

      {/* Submit Laundry Request */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="bg-muted text-foreground px-4 py-2 rounded-t-md -mx-6 -mt-6 mb-6">
            <h3 className="text-lg font-semibold">SUBMIT LAUNDRY REQUEST</h3>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={user?.name || ""}
                  readOnly
                  data-testid="input-laundry-name"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={user?.phone || ""}
                  readOnly
                  data-testid="input-laundry-phone"
                />
              </div>
              <div>
                <Label htmlFor="clothDetails">Cloth Details</Label>
                <Textarea
                  id="clothDetails"
                  value={laundryData.clothDetails}
                  onChange={(e) => setLaundryData(prev => ({ ...prev, clothDetails: e.target.value }))}
                  placeholder="Describe the clothes (e.g., 3 shirts, 2 pants, 5 undergarments...)"
                  className="h-24"
                  required
                  data-testid="textarea-cloth-details"
                />
              </div>
              <div>
                <Label htmlFor="room">Room Number</Label>
                <Input
                  id="room"
                  value="A-205"
                  readOnly
                  data-testid="input-laundry-room"
                />
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={new Date().toISOString().split('T')[0]}
                  readOnly
                  data-testid="input-laundry-date"
                />
              </div>
              <div>
                <Label>Upload Image of Clothes</Label>
                <FileUpload
                  onUpload={handleFileUpload}
                  accept=".jpg,.jpeg,.png"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <Button 
                type="submit" 
                disabled={laundryMutation.isPending}
                data-testid="button-submit-laundry"
              >
                {laundryMutation.isPending ? "Submitting..." : "Submit Laundry Request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* View Laundry History */}
      <Card>
        <CardContent className="p-6">
          <div className="bg-muted text-foreground px-4 py-2 rounded-t-md -mx-6 -mt-6 mb-6">
            <h3 className="text-lg font-semibold">VIEW MY LAUNDRY REQUESTS</h3>
          </div>
          
          <div className="flex space-x-4 mb-6">
            <div className="flex-1">
              <Label htmlFor="searchPhone">Enter Phone Number</Label>
              <Input
                id="searchPhone"
                type="tel"
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                placeholder="Enter phone number"
                data-testid="input-search-laundry-phone"
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={() => setSearchPhone(user?.phone || "")}
                data-testid="button-view-laundry-requests"
              >
                View My Requests
              </Button>
            </div>
          </div>

          {!searchPhone && (
            <div className="bg-accent text-accent-foreground p-3 rounded-md mb-4">
              Enter your phone number above to view your laundry requests.
            </div>
          )}

          {/* Laundry History Table */}
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Cloth Details</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Pickup Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border" data-testid="table-laundry-history">
                  {filteredRequests.length > 0 ? (
                    filteredRequests.map((request: any) => (
                      <tr key={request.id}>
                        <td className="px-4 py-3">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">{request.clothDetails}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            request.status === 'completed' ? 'bg-green-100 text-green-800' :
                            request.status === 'ready' ? 'bg-accent/10 text-accent' :
                            request.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {request.status === 'ready' ? 'Ready for Pickup' : 
                             request.status === 'in-progress' ? 'In Progress' :
                             request.status === 'completed' ? 'Completed' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {request.pickupDate ? 
                            new Date(request.pickupDate).toLocaleDateString() : 
                            "TBD"
                          }
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                        {searchPhone ? "No laundry requests found" : "Enter your phone number to view requests"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
