import { useId } from 'react';
import { useFormContext } from '../context/FormContext.js';

export default function InputField({
  name,
  label,
  type = 'text',
  as = 'input',
  placeholder,
  options = [],
  rows = 4,
  required = false,
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const { values, errors, touched, submittedOnce, handleChange, handleBlur } = useFormContext();

  const value = values[name] ?? '';
  const error = errors[name];
  const showError = Boolean(error && (touched[name] || submittedOnce));

  const sharedProps = {
    id,
    name,
    value,
    onChange: (e) => handleChange(name, e.target.value),
    onBlur: () => handleBlur(name),
    'aria-invalid': showError,
    'aria-describedby': showError ? errorId : undefined,
    required,
  };

  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="required-mark" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>

      {as === 'textarea' ? (
        <textarea {...sharedProps} rows={rows} placeholder={placeholder} className="field-control" />
      ) : as === 'select' ? (
        <select {...sharedProps} className="field-control">
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input {...sharedProps} type={type} placeholder={placeholder} className="field-control" />
      )}

      {showError && (
        <span id={errorId} role="alert" className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
