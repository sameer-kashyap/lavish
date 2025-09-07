import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

export default function Complaints() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [complaintText, setComplaintText] = useState("");
  const [searchPhone, setSearchPhone] = useState("");

  const { data: complaints, isLoading } = useQuery({
    queryKey: ["/api/complaints"],
  });

  const complaintMutation = useMutation({
    mutationFn: async (complaint: string) => {
      const response = await apiRequest("POST", "/api/complaints", {
        complaint,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      toast({
        title: "Complaint submitted",
        description: "Your complaint has been submitted successfully.",
      });
      setComplaintText("");
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Failed to submit complaint",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim()) {
      toast({
        title: "Missing information",
        description: "Please describe your complaint.",
        variant: "destructive",
      });
      return;
    }
    complaintMutation.mutate(complaintText);
  };

  const filteredComplaints = (complaints as any)?.filter((complaint: any) =>
    !searchPhone || user?.phone?.includes(searchPhone)
  ) || [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Complaint Section</h1>
        <p className="text-muted-foreground mt-1">Submit new complaints and track existing ones</p>
      </div>

      {/* Submit New Complaint */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="bg-primary text-primary-foreground px-4 py-2 rounded-t-md -mx-6 -mt-6 mb-6">
            <h3 className="text-lg font-semibold">FILL ALL INFO</h3>
          </div>
          <h4 className="text-md font-medium mb-4 text-accent">Complaint Info</h4>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={new Date().toISOString().split('T')[0]}
                  readOnly
                  data-testid="input-complaint-date"
                />
              </div>
              <div></div>
              <div className="md:col-span-2">
                <Label htmlFor="complaint">Complaint</Label>
                <Textarea
                  id="complaint"
                  value={complaintText}
                  onChange={(e) => setComplaintText(e.target.value)}
                  placeholder="Describe your complaint in detail..."
                  className="h-24"
                  required
                  data-testid="textarea-complaint"
                />
              </div>
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={user?.name || ""}
                  readOnly
                  data-testid="input-complainant-name"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={user?.phone || ""}
                  readOnly
                  data-testid="input-complainant-phone"
                />
              </div>
              <div>
                <Label htmlFor="room">Room Number</Label>
                <Input
                  id="room"
                  value="A-205"
                  readOnly
                  data-testid="input-complainant-room"
                />
              </div>
            </div>
            
            <div className="mt-6 flex space-x-3">
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setComplaintText("")}
                data-testid="button-cancel-complaint"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={complaintMutation.isPending}
                data-testid="button-submit-complaint"
              >
                {complaintMutation.isPending ? "Submitting..." : "Save"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* View Complaints */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">My Complaints</h3>
          <h4 className="text-md font-medium mb-4 text-muted-foreground">VIEW COMPLAINTS BY PHONE NUMBER</h4>
          
          <div className="flex space-x-4 mb-6">
            <div className="flex-1">
              <Input
                type="tel"
                placeholder="Enter Phone Number"
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                data-testid="input-search-phone"
              />
            </div>
            <Button 
              onClick={() => setSearchPhone(user?.phone || "")}
              data-testid="button-view-complaints"
            >
              View My Complaints
            </Button>
          </div>

          {/* Complaints List */}
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <div className="space-y-4" data-testid="container-complaints-list">
              {filteredComplaints.length > 0 ? (
                filteredComplaints.map((complaint: any) => (
                  <div key={complaint.id} className="p-4 border border-border rounded-md">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium" data-testid={`text-complaint-${complaint.id}`}>
                        Complaint #{complaint.id.slice(-8)}
                      </h5>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        complaint.status === 'resolved' ? 'bg-accent/10 text-accent' :
                        complaint.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {complaint.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Submitted on {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm">{complaint.complaint}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {searchPhone ? "No complaints found for this phone number" : "Enter your phone number to view complaints"}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
