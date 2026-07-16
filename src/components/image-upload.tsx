'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Loader2, Upload, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
}

export function ImageUpload({ value, onChange }: ImageUploadProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow re-selecting the same file later
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Unsupported file type',
        description: 'Please upload a JPEG, PNG, WEBP, or GIF image.',
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast({
        variant: 'destructive',
        title: 'Image too large',
        description: 'Please choose an image under 5MB.',
      });
      return;
    }

    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    if (!publicKey) {
      toast({
        variant: 'destructive',
        title: 'Image upload not configured',
        description: 'Missing ImageKit environment variables. See FIREBASE_SETUP.md.',
      });
      return;
    }

    setIsUploading(true);
    try {
      // 1. Get a short-lived signature from our own server (never expose
      //    the ImageKit private key to the browser).
      const authResponse = await fetch('/api/imagekit-auth');
      if (!authResponse.ok) {
        throw new Error('Failed to get upload authentication.');
      }
      const { signature, expire, token } = await authResponse.json();

      // 2. Upload the file directly to ImageKit using that signature.
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', file.name);
      formData.append('publicKey', publicKey);
      formData.append('signature', signature);
      formData.append('expire', expire);
      formData.append('token', token);

      const uploadResponse = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed with status ${uploadResponse.status}`);
      }

      const data = await uploadResponse.json();
      onChange(data.url as string);
    } catch (error) {
      console.error('Image upload failed:', error);
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: 'Something went wrong uploading your image. Please try again.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    onChange('');
  };

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative w-full max-w-xs aspect-video rounded-md overflow-hidden border">
          <Image src={value} alt="Item preview" fill className="object-cover" unoptimized />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 h-7 w-7"
            onClick={handleRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center w-full max-w-xs aspect-video rounded-md border border-dashed cursor-pointer hover:bg-secondary/50 transition-colors"
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Uploading…</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <Upload className="h-6 w-6" />
              <span>Click to upload an image</span>
              <span className="text-xs">JPEG, PNG, WEBP, or GIF — up to 5MB</span>
            </div>
          )}
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />
    </div>
  );
}