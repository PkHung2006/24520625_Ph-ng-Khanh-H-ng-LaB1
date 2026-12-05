import { useReducer, useState, useId, useCallback } from 'react';
import {
  PHASES,
  ALLOWED_TRANSITIONS,
  initialState,
  relationshipReducer,
  deriveEffortMetrics,
} from '../fsm/relationshipFsm';
import { useGhostingTimer } from '../hooks/useGhostingTimer';
import './SituationshipAnalyzer.css';

const PHASE_META = {
  [PHASES.FRIENDS]: { label: 'FRIENDS', desc: 'Bạn bè — chưa có tín hiệu yêu đương' },
  [PHASES.DATING_NO_LOVE]: { label: 'DATING_NO_LOVE', desc: 'Hẹn hò nhưng không yêu' },
  [PHASES.OFFICIAL_LOVE]: { label: 'OFFICIAL_LOVE', desc: 'Cam kết hai chiều chính thức' },
  [PHASES.GHOSTED_EXIT]: { label: 'GHOSTED_EXIT', desc: 'Đã thoát & giải phóng bộ nhớ' },
};

function validateSignalForm(form) {
  const errors = {};
  if (!form.label.trim()) {
    errors.label = 'Vui lòng nhập mô tả tín hiệu nỗ lực.';
  }
  const steps = Number(form.steps);
  if (!Number.isFinite(steps) || steps <= 0) {
    errors.steps = 'Số lần (steps) phải là số lớn hơn 0.';
  }
  const multiplier = Number(form.multiplier);
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    errors.multiplier = 'Trọng số (multiplier) phải lớn hơn 0.';
  }
  return errors;
}

export default function SituationshipAnalyzer() {
  const [state, dispatch] = useReducer(relationshipReducer, initialState);

  // Signal form state (synchronous validation — zero useEffect)
  const [signalForm, setSignalForm] = useState({
    actor: 'EM',
    label: '',
    steps: '100',
    multiplier: '0.1',
  });
  const [submittedAttempt, setSubmittedAttempt] = useState(false);

  // Messenger input state
  const [messageText, setMessageText] = useState('');

  // Stable WCAG 2.2 AA IDs via useId()
  const baseId = useId();
  const actorId = `${baseId}-actor`;
  const labelId = `${baseId}-label`;
  const labelErrId = `${baseId}-label-err`;
  const stepsId = `${baseId}-steps`;
  const stepsErrId = `${baseId}-steps-err`;
  const multiplierId = `${baseId}-multiplier`;
  const multiplierErrId = `${baseId}-multiplier-err`;
  const messageId = `${baseId}-message`;

  // Pure Derived State computed synchronously in render pass
  const metrics = deriveEffortMetrics(state);
  const formErrors = validateSignalForm(signalForm);
  const isFormValid = Object.keys(formErrors).length === 0;
  const allowedNextPhases = ALLOWED_TRANSITIONS[state.phase] || [];

  // 'Seen Không Rep' 5s Ghosting Timer + AbortController
  const handleGhostTimeout = useCallback(() => {
    dispatch({ type: 'TRANSITION', payload: PHASES.GHOSTED_EXIT });
  }, []);

  const {
    status: ghostStatus,
    secondsLeft,
    pendingMessage,
    sendMessage,
    simulateReply,
    abortPending,
  } = useGhostingTimer(state.activeTarget, handleGhostTimeout);

  const handleAddSignal = (e) => {
    e.preventDefault();
    setSubmittedAttempt(true);
    if (!isFormValid) return;

    dispatch({
      type: 'ADD_SIGNAL',
      payload: {
        actor: signalForm.actor,
        label: signalForm.label,
        steps: Number(signalForm.steps),
        multiplier: Number(signalForm.multiplier),
      },
    });

    setSignalForm((prev) => ({ ...prev, label: '' }));
    setSubmittedAttempt(false);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessage(messageText);
    setMessageText('');
  };

  const ghostAnnouncement = (() => {
    if (ghostStatus === 'WAITING') {
      return `Đang chờ phản hồi "${pendingMessage?.text}" — còn ${secondsLeft}s trước khi kích hoạt Seen Không Rep...`;
    }
    if (ghostStatus === 'GHOSTED') {
      return 'SEEN KHÔNG REP (5s timeout): Tự động chuyển sang GHOSTED_EXIT và giải phóng tài nguyên!';
    }
    if (ghostStatus === 'ABORTED') {
      return 'AbortController đã hủy promise chờ phản hồi và dọn bộ nhớ sạch sẽ.';
    }
    if (ghostStatus === 'REPLIED') {
      return 'Đã nhận phản hồi kịp thời — hủy bộ đếm Ghosting an toàn.';
    }
    return '';
  })();

  return (
    <main className="analyzer-shell">
      <header className="analyzer-header">
        <span className="badge">V-POP FSM // LAB 4 HOMEWORK 4</span>
        <h1>&apos;Hẹn Hò Nhưng Không Yêu&apos; State Machine</h1>
        <p className="subtitle">
          <code>&lt;SituationshipAnalyzer /&gt;</code> — Chống Boolean Soup, Asymmetric Effort Derived State &amp; AbortController.
        </p>
      </header>

      {/* Accessible Red-Flag & Ghosting Live Region */}
      <output
        role="status"
        aria-live="polite"
        className={`live-alert ${metrics.isRedFlag || ghostStatus === 'GHOSTED' ? 'is-danger' : 'is-safe'}`}
      >
        <strong>{metrics.redFlag}</strong>
        {ghostAnnouncement && <span className="ghost-line">{ghostAnnouncement}</span>}
      </output>

      {/* 1. Strict Deterministic FSM Section */}
      <section className="card" aria-labelledby={`${baseId}-fsm-heading`}>
        <h2 id={`${baseId}-fsm-heading`}>1. Relationship FSM (Zero Boolean Soup)</h2>
        <div className="phase-banner" data-phase={state.phase}>
          <span className="phase-code">{PHASE_META[state.phase].label}</span>
          <span className="phase-desc">{PHASE_META[state.phase].desc}</span>
        </div>

        <div className="button-grid">
          {Object.values(PHASES).map((phase) => {
            const isCurrent = state.phase === phase;
            const isAllowed = allowedNextPhases.includes(phase);
            return (
              <button
                key={phase}
                type="button"
                className={`phase-btn ${isCurrent ? 'is-current' : ''}`}
                disabled={!isAllowed}
                onClick={() => dispatch({ type: 'TRANSITION', payload: phase })}
              >
                {phase}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="secondary-btn"
          onClick={() => {
            abortPending();
            dispatch({ type: 'RESET' });
          }}
        >
          Reset FSM về mặc định
        </button>
      </section>

      {/* 2. Asymmetric Effort Derived State & Signal Input Form */}
      <section className="card" aria-labelledby={`${baseId}-effort-heading`}>
        <h2 id={`${baseId}-effort-heading`}>2. Asymmetric Effort (&apos;Cố Trăm Lần vs Một Phần&apos;)</h2>

        <dl className="score-grid">
          <div className="score-box score-em">
            <dt>Điểm của EM</dt>
            <dd>{metrics.emScore.toFixed(1)}</dd>
          </div>
          <div className="score-box score-aido">
            <dt>Điểm của AI ĐÓ</dt>
            <dd>{metrics.aiDoScore.toFixed(1)}</dd>
          </div>
        </dl>

        <div className="ratio-bar" aria-hidden="true">
          <div className="ratio-em" style={{ width: `${metrics.emSharePercent}%` }} />
          <div className="ratio-aido" style={{ width: `${metrics.aiDoSharePercent}%` }} />
        </div>

        <form className="signal-form" onSubmit={handleAddSignal} noValidate>
          <div className="field">
            <label htmlFor={actorId}>Đối tượng (Actor)</label>
            <select
              id={actorId}
              value={signalForm.actor}
              onChange={(e) => setSignalForm((prev) => ({ ...prev, actor: e.target.value }))}
            >
              <option value="EM">EM (trọng số thấp)</option>
              <option value="AI_DO">AI ĐÓ (trọng số cao)</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor={labelId}>Hành động / Tín hiệu</label>
            <input
              id={labelId}
              type="text"
              placeholder="VD: Nhắn tin chúc ngủ ngon"
              value={signalForm.label}
              aria-invalid={submittedAttempt && !!formErrors.label}
              aria-describedby={submittedAttempt && formErrors.label ? labelErrId : undefined}
              onChange={(e) => setSignalForm((prev) => ({ ...prev, label: e.target.value }))}
            />
            {submittedAttempt && formErrors.label && (
              <span id={labelErrId} role="alert" className="field-error">
                {formErrors.label}
              </span>
            )}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor={stepsId}>Số lần (steps)</label>
              <input
                id={stepsId}
                type="number"
                min="1"
                step="1"
                value={signalForm.steps}
                aria-invalid={submittedAttempt && !!formErrors.steps}
                aria-describedby={submittedAttempt && formErrors.steps ? stepsErrId : undefined}
                onChange={(e) => setSignalForm((prev) => ({ ...prev, steps: e.target.value }))}
              />
              {submittedAttempt && formErrors.steps && (
                <span id={stepsErrId} role="alert" className="field-error">
                  {formErrors.steps}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor={multiplierId}>Trọng số (weight)</label>
              <input
                id={multiplierId}
                type="number"
                min="0.01"
                step="0.05"
                value={signalForm.multiplier}
                aria-invalid={submittedAttempt && !!formErrors.multiplier}
                aria-describedby={submittedAttempt && formErrors.multiplier ? multiplierErrId : undefined}
                onChange={(e) => setSignalForm((prev) => ({ ...prev, multiplier: e.target.value }))}
              />
              {submittedAttempt && formErrors.multiplier && (
                <span id={multiplierErrId} role="alert" className="field-error">
                  {formErrors.multiplier}
                </span>
              )}
            </div>
          </div>

          <button type="submit" className="primary-btn">
            + Ghi nhận EffortSignal
          </button>
        </form>

        <ul className="signal-log" aria-label="Lịch sử tín hiệu nỗ lực">
          {state.signals.map((sig) => (
            <li key={sig.id} className={`signal-item actor-${sig.actor.toLowerCase()}`}>
              <div>
                <strong>{sig.actor === 'EM' ? 'EM' : 'AI ĐÓ'}:</strong> {sig.label}
              </div>
              <span className="signal-math">
                {sig.steps} × {sig.multiplier} = <strong>{(sig.steps * sig.multiplier).toFixed(1)}</strong>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. 'Seen Không Rep' 5s Ghosting Timer & AbortController */}
      <section className="card" aria-labelledby={`${baseId}-ghost-heading`}>
        <h2 id={`${baseId}-ghost-heading`}>3. &apos;Seen Không Rep&apos; Timer (5s) &amp; AbortController</h2>

        <div className="target-switch" role="group" aria-label="Chọn đối tượng nhắn tin">
          <button
            type="button"
            className={`target-btn ${state.activeTarget === 'EM' ? 'is-active' : ''}`}
            onClick={() => dispatch({ type: 'SWITCH_TARGET', payload: 'EM' })}
          >
            Nhắn cho EM
          </button>
          <button
            type="button"
            className={`target-btn ${state.activeTarget === 'AI_DO' ? 'is-active' : ''}`}
            onClick={() => dispatch({ type: 'SWITCH_TARGET', payload: 'AI_DO' })}
          >
            Chuyển sang AI ĐÓ (Abort)
          </button>
        </div>

        <form className="message-form" onSubmit={handleSendMessage}>
          <div className="field">
            <label htmlFor={messageId}>Nội dung tin nhắn (chờ 5s nếu không rep)</label>
            <input
              id={messageId}
              type="text"
              placeholder="VD: Anh đang làm gì đó?"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
            />
          </div>

          <div className="action-row">
            <button type="submit" className="primary-btn" disabled={!messageText.trim()}>
              Gửi tin nhắn (5s)
            </button>
            <button
              type="button"
              className="secondary-btn"
              disabled={ghostStatus !== 'WAITING'}
              onClick={simulateReply}
            >
              Giả lập đã Rep
            </button>
          </div>
        </form>

        <dl className="timer-meta">
          <div>
            <dt>Trạng thái Timer</dt>
            <dd>{ghostStatus}</dd>
          </div>
          <div>
            <dt>Đếm ngược</dt>
            <dd>{secondsLeft}s</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
