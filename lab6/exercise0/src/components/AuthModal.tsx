import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  LoginSchema,
  RegisterSchema,
  type LoginPayload,
  type RegisterPayload,
} from '../types/auth';

type AuthMode = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  mode: AuthMode;
  onClose: () => void;
  onLogin: (payload: LoginPayload) => Promise<void>;
  onRegister: (payload: RegisterPayload) => Promise<void>;
}

interface FieldErrors {
  username?: string;
  email?: string;
  password?: string;
}

export function AuthModal({
  open,
  mode,
  onClose,
  onLogin,
  onRegister,
}: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const titleId = useId();
  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const resetForm = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setFieldErrors({});
    setSubmitError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError(null);

    if (mode === 'register') {
      const parsed = RegisterSchema.safeParse({ username, email, password });
      if (!parsed.success) {
        const nextErrors: FieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0];
          if (field === 'username' || field === 'email' || field === 'password') {
            nextErrors[field] = issue.message;
          }
        }
        setFieldErrors(nextErrors);
        return;
      }

      setSubmitting(true);
      try {
        await onRegister(parsed.data);
        handleClose();
      } catch (err: unknown) {
        setSubmitError(
          err instanceof Error ? err.message : 'Registration failed.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = LoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'email' || field === 'password') {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onLogin(parsed.data);
      handleClose();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      className="auth-dialog"
    >
      <div className="auth-dialog__header">
        <h2 id={titleId}>
          {mode === 'register' ? 'Create Account' : 'Sign In'}
        </h2>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close authentication modal"
          className="auth-dialog__close"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        {mode === 'register' && (
          <div className="auth-form__field">
            <label htmlFor={usernameId}>Username</label>
            <input
              id={usernameId}
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={
                fieldErrors.username ? `${usernameId}-error` : undefined
              }
              required
            />
            {fieldErrors.username && (
              <p
                id={`${usernameId}-error`}
                role="alert"
                className="auth-form__error"
              >
                {fieldErrors.username}
              </p>
            )}
          </div>
        )}

        <div className="auth-form__field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
            required
          />
          {fieldErrors.email && (
            <p id={`${emailId}-error`} role="alert" className="auth-form__error">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="auth-form__field">
          <label htmlFor={passwordId}>Password</label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete={
              mode === 'register' ? 'new-password' : 'current-password'
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? `${passwordId}-error` : undefined
            }
            required
          />
          {fieldErrors.password && (
            <p
              id={`${passwordId}-error`}
              role="alert"
              className="auth-form__error"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className="auth-form__error">
            {submitError}
          </p>
        )}

        <div className="auth-form__actions">
          <button type="button" onClick={handleClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting
              ? 'Submitting...'
              : mode === 'register'
                ? 'Register'
                : 'Sign In'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
