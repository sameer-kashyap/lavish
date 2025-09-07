import { useState } from "react";
import { Button } from "./button";
import { Input } from "./input";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
  onUpload: (file: File) => void;
  accept?: string;
  maxSize?: number;
  className?: string;
  children?: React.ReactNode;
}

export function FileUpload({ 
  onUpload, 
  accept = ".jpg,.jpeg,.png,.pdf", 
  maxSize = 10 * 1024 * 1024,
  className,
  children
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const handleFile = (file: File) => {
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: `File size must be less than ${maxSize / (1024 * 1024)}MB`,
        variant: "destructive",
      });
      return;
    }

    const allowedTypes = accept.split(',').map(type => type.trim().replace('.', ''));
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    if (!fileExtension || !allowedTypes.includes(fileExtension)) {
      toast({
        title: "Invalid file type",
        description: `Please upload a file with one of these extensions: ${accept}`,
        variant: "destructive",
      });
      return;
    }

    onUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
        isDragging ? "border-primary bg-primary/5" : "border-border"
      } ${className}`}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={() => setIsDragging(true)}
      onDragLeave={() => setIsDragging(false)}
    >
      <div className="space-y-2">
        <i className="fas fa-cloud-upload-alt text-3xl text-muted-foreground"></i>
        <div className="text-sm text-muted-foreground">
          <label className="cursor-pointer text-primary hover:text-primary/80 font-medium">
            Upload a file
            <Input
              type="file"
              className="sr-only"
              accept={accept}
              onChange={handleFileSelect}
              data-testid="input-file-upload"
            />
          </label>
          <span className="ml-1">or drag and drop</span>
        </div>
        <p className="text-xs text-muted-foreground">
          {accept.toUpperCase().replace(/\./g, '')} up to {maxSize / (1024 * 1024)}MB
        </p>
        {children}
      </div>
    </div>
  );
}
