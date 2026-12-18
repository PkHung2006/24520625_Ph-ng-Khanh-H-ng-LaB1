import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { PostComposerSchema, PostSchema, type Post } from '../types/post';

interface PostComposerProps {
  authorUid: string;
  username: string;
  onPostCreated: (post: Post) => void;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export function PostComposer({
  authorUid,
  username,
  onPostCreated,
}: PostComposerProps) {
  const captionId = useId();
  const fileId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setError('Only JPEG, PNG, and WebP images are allowed.');
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image exceeds the 5MB limit.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const parsedCaption = PostComposerSchema.safeParse({ caption });
    if (!parsedCaption.success) {
      setError(parsedCaption.error.issues[0]?.message ?? 'Invalid caption.');
      return;
    }

    // Native browser FormData (never import Node.js 'form-data' or set manual boundaries)
    const formData = new FormData();
    formData.append('authorUid', authorUid);
    formData.append('username', username);
    formData.append('caption', parsedCaption.data.caption);
    if (selectedFile) {
      formData.append('media', selectedFile);
    }

    const mediaUrl = selectedFile
      ? URL.createObjectURL(selectedFile)
      : 'https://placehold.co/800x450/0f172a/38bdf8?text=Evidence+Preview';

    const candidatePost = {
      _id: crypto.randomUUID(),
      authorUid,
      username,
      caption: parsedCaption.data.caption,
      mediaUrl,
      createdAt: new Date().toISOString(),
    };

    const validatedPost = PostSchema.safeParse(candidatePost);
    if (!validatedPost.success) {
      setError('Failed to validate post payload.');
      return;
    }

    onPostCreated(validatedPost.data);
    setCaption('');
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setStatusMessage(
      `Prepared native FormData (${Array.from(formData.keys()).join(', ')}) and merged delta post.`
    );
  };

  return (
    <section className="composer-card" aria-label="Create evidence post">
      <h2>Create Post (Native FormData)</h2>
      <form onSubmit={handleSubmit} noValidate className="composer-form">
        <div className="auth-form__field">
          <label htmlFor={captionId}>Caption</label>
          <textarea
            id={captionId}
            name="caption"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Share verified evidence details..."
            aria-invalid={Boolean(error)}
          />
        </div>

        <div className="auth-form__field">
          <label htmlFor={fileId}>Attach image (optional, max 5MB)</label>
          <input
            ref={fileInputRef}
            id={fileId}
            name="media"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
        </div>

        {error && (
          <p role="alert" className="auth-form__error">
            {error}
          </p>
        )}

        {statusMessage && (
          <p role="status" className="composer-status">
            {statusMessage}
          </p>
        )}

        <div className="composer-form__actions">
          <button type="submit">Publish Post</button>
        </div>
      </form>
    </section>
  );
}
