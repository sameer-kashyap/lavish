import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUpload } from "@/components/ui/file-upload";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function RoomDetails() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [paymentData, setPaymentData] = useState({
    amount: "",
    month: "",
    year: new Date().getFullYear(),
  });

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["/api/user/profile"],
  });

  const { data: room, isLoading: roomLoading } = useQuery({
    queryKey: ["/api/room", (profile as any)?.roomId],
    enabled: !!(profile as any)?.roomId,
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ["/api/payments"],
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ file, data }: { file: File; data: any }) => {
      const formData = new FormData();
      formData.append("transactionProof", file);
      formData.append("amount", data.amount);
      formData.append("month", data.month);
      formData.append("year", data.year.toString());
      
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Payment submission failed");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      toast({
        title: "Payment submitted",
        description: "Your payment proof has been submitted for verification.",
      });
      setPaymentData({ amount: "", month: "", year: new Date().getFullYear() });
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Failed to submit payment",
        variant: "destructive",
      });
    },
  });

  const handlePaymentSubmit = (file: File) => {
    if (!paymentData.amount || !paymentData.month) {
      toast({
        title: "Missing information",
        description: "Please fill in amount and month before uploading receipt.",
        variant: "destructive",
      });
      return;
    }
    
    paymentMutation.mutate({ file, data: paymentData });
  };

  if (profileLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Room Details</h1>
        <p className="text-muted-foreground mt-1">Your room information and payment details</p>
      </div>

      {/* Room Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Room Information</h3>
            {roomLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : room ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="font-medium">Room No:</span>
                  <span data-testid="text-room-number">{(room as any).roomNumber}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="font-medium">AC Status:</span>
                  <span className={`px-2 py-1 rounded-full text-sm ${(room as any).acStatus ? 'bg-accent/10 text-accent' : 'bg-muted text-muted-foreground'}`}>
                    {(room as any).acStatus ? "AC" : "Non-AC"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="font-medium">Booking Seat:</span>
                  <span data-testid="text-booking-seat">{(room as any).bookingSeat || "Not assigned"}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="font-medium">Monthly Fee:</span>
                  <span className="text-lg font-bold text-foreground" data-testid="text-room-fee">₹{(room as any).monthlyFee}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No room assigned</p>
            )}
          </CardContent>
        </Card>

        {/* Payment QR Code */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-center">Payment Barcode</h3>
            <div className="flex flex-col items-center">
              <div className="w-40 h-40 border border-border rounded-lg mb-4 flex items-center justify-center bg-muted">
                <div className="text-center">
                  <i className="fas fa-qrcode text-4xl text-muted-foreground mb-2"></i>
                  <p className="text-xs text-muted-foreground">QR Code</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">Scan this barcode to make payment for your room rent</p>
              <p className="text-xs text-muted-foreground mt-2">UPI ID: bedd@paytm</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Transaction Proof */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Upload Transaction Proof</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                value={paymentData.amount}
                onChange={(e) => setPaymentData(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="Enter amount"
                data-testid="input-payment-amount"
              />
            </div>
            <div>
              <Label htmlFor="month">Month</Label>
              <Input
                id="month"
                value={paymentData.month}
                onChange={(e) => setPaymentData(prev => ({ ...prev, month: e.target.value }))}
                placeholder="e.g., January 2025"
                data-testid="input-payment-month"
              />
            </div>
          </div>
          <div>
            <Label>Transaction Screenshot</Label>
            <FileUpload
              onUpload={handlePaymentSubmit}
              accept=".jpg,.jpeg,.png,.pdf"
              className="mt-2"
            >
              <Button 
                type="button" 
                disabled={paymentMutation.isPending}
                data-testid="button-submit-payment"
              >
                {paymentMutation.isPending ? "Submitting..." : "Submit Receipt"}
              </Button>
            </FileUpload>
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Payment History</h3>
          {paymentsLoading ? (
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
                    <th className="px-4 py-3 text-left font-medium text-foreground">Amount</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Month</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-foreground">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border" data-testid="table-payment-history">
                  {(payments as any)?.length ? (
                    (payments as any).map((payment: any) => (
                      <tr key={payment.id}>
                        <td className="px-4 py-3">
                          {new Date(payment.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">₹{payment.amount}</td>
                        <td className="px-4 py-3">{payment.month}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            payment.status === 'verified' ? 'bg-accent/10 text-accent' :
                            payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-destructive/10 text-destructive'
                          }`}>
                            {payment.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {payment.transactionProof && (
                            <a 
                              href={payment.transactionProof} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80 text-sm"
                              data-testid={`link-receipt-${payment.id}`}
                            >
                              <i className="fas fa-download mr-1"></i>View
                            </a>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        No payment history found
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
