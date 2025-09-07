import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileUpload } from "@/components/ui/file-upload";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: profile, isLoading } = useQuery({
    queryKey: ["/api/user/profile"],
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    height: "",
    weight: "",
    bloodGroup: "",
    maritalStatus: "",
    fatherName: "",
    motherName: "",
    fatherOccupation: "",
    guardianMobile: "",
    currentAddress: "",
    permanentAddress: "",
    instituteName: "",
    course: "",
  });

  // Update form data when profile loads
  useEffect(() => {
    if (profile) {
      setFormData({
        name: (profile as any).name || "",
        email: (profile as any).email || "",
        phone: (profile as any).phone || "",
        dateOfBirth: (profile as any).dateOfBirth || "",
        height: (profile as any).height || "",
        weight: (profile as any).weight || "",
        bloodGroup: (profile as any).bloodGroup || "",
        maritalStatus: (profile as any).maritalStatus || "",
        fatherName: (profile as any).fatherName || "",
        motherName: (profile as any).motherName || "",
        fatherOccupation: (profile as any).fatherOccupation || "",
        guardianMobile: (profile as any).guardianMobile || "",
        currentAddress: (profile as any).currentAddress || "",
        permanentAddress: (profile as any).permanentAddress || "",
        instituteName: (profile as any).instituteName || "",
        course: (profile as any).course || "",
      });
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", "/api/user/profile", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const fileUploadMutation = useMutation({
    mutationFn: async ({ file, type }: { file: File; type: string }) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch(`/api/upload/${type}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Upload failed");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      toast({
        title: "File uploaded",
        description: "Your file has been uploaded successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload file",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleFileUpload = (file: File, type: string) => {
    fileUploadMutation.mutate({ file, type });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96" />
          <div className="lg:col-span-2">
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your personal information and documents</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Picture Upload */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Profile Picture</h3>
                <div className="flex flex-col items-center">
                  {(profile as any)?.profilePicture ? (
                    <img 
                      src={(profile as any).profilePicture} 
                      alt="Profile" 
                      className="w-32 h-32 rounded-full object-cover border-4 border-border mb-4"
                      data-testid="img-profile-picture"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center border-4 border-border mb-4">
                      <i className="fas fa-user text-4xl text-muted-foreground"></i>
                    </div>
                  )}
                  <FileUpload
                    onUpload={(file) => handleFileUpload(file, "profile")}
                    accept=".jpg,.jpeg,.png"
                    maxSize={2 * 1024 * 1024}
                  >
                    <Button type="button" size="sm" data-testid="button-change-photo">
                      Change Photo
                    </Button>
                  </FileUpload>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Personal Information */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                      data-testid="input-date-of-birth"
                    />
                  </div>
                  <div>
                    <Label htmlFor="height">Height</Label>
                    <Input
                      id="height"
                      value={formData.height}
                      onChange={(e) => setFormData(prev => ({ ...prev, height: e.target.value }))}
                      placeholder="e.g., 5'8&quot;"
                      data-testid="input-height"
                    />
                  </div>
                  <div>
                    <Label htmlFor="weight">Weight</Label>
                    <Input
                      id="weight"
                      value={formData.weight}
                      onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                      placeholder="e.g., 68 kg"
                      data-testid="input-weight"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bloodGroup">Blood Group</Label>
                    <Select value={formData.bloodGroup} onValueChange={(value) => setFormData(prev => ({ ...prev, bloodGroup: value }))}>
                      <SelectTrigger data-testid="select-blood-group">
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="maritalStatus">Marital Status</Label>
                    <Select value={formData.maritalStatus} onValueChange={(value) => setFormData(prev => ({ ...prev, maritalStatus: value }))}>
                      <SelectTrigger data-testid="select-marital-status">
                        <SelectValue placeholder="Select marital status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Single">Single</SelectItem>
                        <SelectItem value="Married">Married</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Family & Guardian Information */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Family & Guardian Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fatherName">Father's Name</Label>
                <Input
                  id="fatherName"
                  value={formData.fatherName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fatherName: e.target.value }))}
                  data-testid="input-father-name"
                />
              </div>
              <div>
                <Label htmlFor="motherName">Mother's Name</Label>
                <Input
                  id="motherName"
                  value={formData.motherName}
                  onChange={(e) => setFormData(prev => ({ ...prev, motherName: e.target.value }))}
                  data-testid="input-mother-name"
                />
              </div>
              <div>
                <Label htmlFor="fatherOccupation">Father's Occupation</Label>
                <Input
                  id="fatherOccupation"
                  value={formData.fatherOccupation}
                  onChange={(e) => setFormData(prev => ({ ...prev, fatherOccupation: e.target.value }))}
                  data-testid="input-father-occupation"
                />
              </div>
              <div>
                <Label htmlFor="guardianMobile">Guardian Mobile</Label>
                <Input
                  id="guardianMobile"
                  type="tel"
                  value={formData.guardianMobile}
                  onChange={(e) => setFormData(prev => ({ ...prev, guardianMobile: e.target.value }))}
                  data-testid="input-guardian-mobile"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Address Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="currentAddress">Current Address</Label>
                <Textarea
                  id="currentAddress"
                  value={formData.currentAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, currentAddress: e.target.value }))}
                  className="h-24"
                  data-testid="textarea-current-address"
                />
              </div>
              <div>
                <Label htmlFor="permanentAddress">Permanent Address</Label>
                <Textarea
                  id="permanentAddress"
                  value={formData.permanentAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, permanentAddress: e.target.value }))}
                  className="h-24"
                  data-testid="textarea-permanent-address"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Institute Information */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Institute Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="instituteName">Institute Name</Label>
                <Input
                  id="instituteName"
                  value={formData.instituteName}
                  onChange={(e) => setFormData(prev => ({ ...prev, instituteName: e.target.value }))}
                  data-testid="input-institute-name"
                />
              </div>
              <div>
                <Label htmlFor="course">Course/Profession</Label>
                <Input
                  id="course"
                  value={formData.course}
                  onChange={(e) => setFormData(prev => ({ ...prev, course: e.target.value }))}
                  data-testid="input-course"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Uploads */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Document Uploads</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <h4 className="font-medium mb-3">Institute ID Card</h4>
                {(profile as any)?.instituteIdCard ? (
                  <div>
                    <img 
                      src={(profile as any).instituteIdCard} 
                      alt="Institute ID" 
                      className="w-full h-40 object-cover rounded-md border border-border mb-2"
                      data-testid="img-institute-id"
                    />
                    <p className="text-xs text-accent">✓ ID card uploaded</p>
                  </div>
                ) : (
                  <FileUpload
                    onUpload={(file) => handleFileUpload(file, "institute-id")}
                    accept=".jpg,.jpeg,.png,.pdf"
                  />
                )}
              </div>
              <div className="text-center">
                <h4 className="font-medium mb-3">Valid ID Proof</h4>
                {(profile as any)?.validIdProof ? (
                  <div>
                    <img 
                      src={(profile as any).validIdProof} 
                      alt="Valid ID" 
                      className="w-full h-40 object-cover rounded-md border border-border mb-2"
                      data-testid="img-valid-id"
                    />
                    <p className="text-xs text-accent">✓ ID proof uploaded</p>
                  </div>
                ) : (
                  <FileUpload
                    onUpload={(file) => handleFileUpload(file, "valid-id")}
                    accept=".jpg,.jpeg,.png,.pdf"
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button 
            type="submit" 
            disabled={updateProfileMutation.isPending}
            data-testid="button-update-profile"
          >
            {updateProfileMutation.isPending ? "Updating..." : "Update Profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
