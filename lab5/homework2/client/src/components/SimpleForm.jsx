import { useState } from 'react';
import { FormContext } from '../context/FormContext.js';
import InputField from './InputField.jsx';
import ShowData from './ShowData.jsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

const INITIAL_VALUES = {
  appellantName: '',
  contactEmail: '',
  appealGround: 'Disproportionate Penalty',
  reason: '',
  evidenceUrl: '',
};

const APPEAL_GROUNDS = [
  { value: 'Disproportionate Penalty', label: 'Disproportionate Penalty' },
  { value: 'Procedural Error', label: 'Procedural Error' },
  { value: 'New Telemetry / Comms Evidence', label: 'New Telemetry / Comms Evidence' },
  { value: 'First-Offense Mitigation', label: 'First-Offense Mitigation' },
];

// Synchronous pure validation matching Express server rules
function validateAppeal(values) {
  const errors = {};

  if (!values.appellantName || values.appellantName.trim().length < 2) {
    errors.appellantName = 'Appellant name must be at least 2 characters.';
  }

  if (
    !values.contactEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail.trim())
  ) {
    errors.contactEmail = 'Please enter a valid contact email address.';
  }

  if (!values.appealGround || !values.appealGround.trim()) {
    errors.appealGround = 'Please select an appeal ground.';
  }

  if (!values.reason || values.reason.trim().length < 20) {
    errors.reason = 'Justification must be at least 20 characters.';
  }

  if (values.evidenceUrl && values.evidenceUrl.trim()) {
    try {
      const parsed = new URL(values.evidenceUrl.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.evidenceUrl = 'Evidence URL must start with http:// or https://.';
      }
    } catch {
      errors.evidenceUrl = 'Please enter a valid URL (e.g., https://example.com/log).';
    }
  }

  return errors;
}

export default function SimpleForm({ playerID, playerName, disabled = false }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submittedAppeal, setSubmittedAppeal] = useState(null);

  // Synchronous derived validation in render pass (zero useEffect)
  const errors = validateAppeal(values);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (name, val) => {
    setValues((prev) => ({ ...prev, [name]: val }));
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmittedOnce(true);
    setSubmitError(null);

    if (!isValid) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/appeals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerID,
          ...values,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || `HTTP ${res.status}: Appeal submission failed`);
      }

      setSubmittedAppeal(payload);
      setValues(INITIAL_VALUES);
      setTouched({});
      setSubmittedOnce(false);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit appeal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel" aria-labelledby="appeal-form-heading">
      <h3 id="appeal-form-heading">Submit Formal Appeal — {playerName}</h3>
      <p className="form-hint">
        Validation runs synchronously during render via React Context (zero{' '}
        <code>useEffect</code> waterfalls).
      </p>

      <FormContext.Provider
        value={{
          values,
          errors,
          isValid,
          touched,
          submittedOnce,
          handleChange,
          handleBlur,
        }}
      >
        <form onSubmit={handleSubmit} noValidate className="appeal-form">
          <div className="form-grid">
            <InputField
              name="appellantName"
              label="Appellant / Representative Name"
              placeholder="e.g., Coach Nguyen"
              required
            />
            <InputField
              name="contactEmail"
              label="Official Contact Email"
              type="email"
              placeholder="legal@team.gg"
              required
            />
          </div>

          <InputField
            name="appealGround"
            label="Primary Appeal Ground"
            as="select"
            options={APPEAL_GROUNDS}
            required
          />

          <InputField
            name="reason"
            label="Detailed Appeal Justification (min. 20 chars)"
            as="textarea"
            rows={4}
            placeholder="Cite rulebook clauses, match timestamps, and mitigating factors..."
            required
          />

          <InputField
            name="evidenceUrl"
            label="Supporting Evidence URL (optional)"
            type="url"
            placeholder="https://tribunal.esports.example/replay/4421"
          />

          {submitError && (
            <div role="alert" className="submit-error">
              {submitError}
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={disabled || submitting || (submittedOnce && !isValid)}
            >
              {disabled
                ? 'Appeal Window Closed'
                : submitting
                  ? 'Submitting Appeal...'
                  : 'Submit Appeal to Tribunal'}
            </button>
            <span className="validity-pill" aria-live="polite">
              {isValid ? 'Form Ready' : `${Object.keys(errors).length} field(s) remaining`}
            </span>
          </div>
        </form>
      </FormContext.Provider>

      <ShowData data={submittedAppeal} />
    </section>
  );
}
