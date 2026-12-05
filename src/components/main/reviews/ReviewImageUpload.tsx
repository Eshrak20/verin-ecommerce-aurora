import {
    Attachment,
    AttachmentAction,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentGroup,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MAX_IMAGES = 6;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface Preview {
  file: File;
  url: string;
}

interface ReviewImageUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  error?: string;
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export default function ReviewImageUpload({
  files,
  onChange,
  error,
}: ReviewImageUploadProps) {
  const [previews, setPreviews] = useState<Preview[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef(new Set<string>());

  // Revoke all remaining object URLs when the component unmounts.
  useEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const selected = Array.from(input.files ?? []);

    // Allow selecting the same file again.
    input.value = "";

    const remaining = Math.max(0, MAX_IMAGES - files.length);

    const valid = selected
      .filter(
        (file) =>
          file.type.startsWith("image/") &&
          file.size <= MAX_FILE_SIZE,
      )
      .slice(0, remaining);

    if (valid.length === 0) return;

    const added = valid.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.add(url);

      return { file, url };
    });

    setPreviews((current) => [...current, ...added]);
    onChange([...files, ...valid]);
  };

  const removeFile = (index: number) => {
    const removed = previews[index];

    if (removed) {
      URL.revokeObjectURL(removed.url);
      previewUrlsRef.current.delete(removed.url);
    }

    setPreviews((current) =>
      current.filter((_, currentIndex) => currentIndex !== index),
    );

    onChange(files.filter((_, currentIndex) => currentIndex !== index));
  };

  return (
    <div className="space-y-3">
      {previews.length > 0 && (
        <AttachmentGroup className="flex-wrap">
          {previews.map(({ file, url }, index) => (
            <Attachment
              key={url}
              orientation="vertical"
              className="w-28"
            >
              <AttachmentMedia variant="image" className="h-20">
                <img
                  src={url}
                  alt={file.name}
                  className="size-full object-cover"
                />
              </AttachmentMedia>

              <AttachmentContent>
                <AttachmentTitle className="truncate text-xs">
                  {file.name}
                </AttachmentTitle>

                <AttachmentDescription>
                  {formatSize(file.size)}
                </AttachmentDescription>
              </AttachmentContent>

              <AttachmentActions>
                <AttachmentAction
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => removeFile(index)}
                >
                  <X className="size-4" />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ))}
        </AttachmentGroup>
      )}

      {files.length < MAX_IMAGES && (
        <div>
          <Input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={handleChange}
            aria-label="Choose review images"
          />

          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="size-4" />
            Upload photos ({files.length}/{MAX_IMAGES})
          </Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Up to {MAX_IMAGES} images, maximum 5 MB each.
      </p>

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}