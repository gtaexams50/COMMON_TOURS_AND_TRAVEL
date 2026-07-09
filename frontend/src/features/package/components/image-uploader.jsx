import { useState } from 'react';
import { useUploadImage } from '../hooks/use-packages';
import { Upload, Loader2, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export function ImageUploader({ label, value, onChange }) {
  const uploadImage = useUploadImage();
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const url = await uploadImage.mutateAsync(file);
      onChange(url);
    } catch {
      // error toast handled by hook
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      {label && <Label className="text-sm font-medium">{label}</Label>}

      {value ? (
        <div className="relative group overflow-hidden rounded-xl border border-border/60 max-w-sm">
          <img src={value} alt="Preview" className="h-40 w-full object-cover" />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => onChange('')}
              className="gap-1.5"
            >
              <X className="h-4 w-4" />
              Remove Image
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all max-w-sm ${
            dragActive ? 'border-primary bg-primary/5' : 'border-border/80 hover:border-primary/50'
          }`}
        >
          <input
            type="file"
            accept="image/*"
            className="hidden"
            id={`file-upload-${label?.replace(/\s+/g, '-').toLowerCase()}`}
            onChange={handleInputChange}
            disabled={uploadImage.isPending}
          />
          <label
            htmlFor={`file-upload-${label?.replace(/\s+/g, '-').toLowerCase()}`}
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            {uploadImage.isPending ? (
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            ) : (
              <Upload className="h-8 w-8 text-muted-foreground" />
            )}
            <div className="text-xs text-muted-foreground mt-1">
              {uploadImage.isPending ? (
                <span className="font-semibold text-primary">Uploading to Cloudinary...</span>
              ) : (
                <>
                  <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                </>
              )}
            </div>
            <span className="text-[10px] text-muted-foreground">PNG, JPG, WEBP up to 5MB</span>
          </label>
        </div>
      )}
    </div>
  );
}
