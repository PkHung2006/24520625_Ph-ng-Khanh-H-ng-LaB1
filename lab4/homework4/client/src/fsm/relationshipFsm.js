// 1. Deterministic Finite State Machine Phases (Banning 'Situationship' Boolean Soup)
export const PHASES = Object.freeze({
  FRIENDS: 'FRIENDS',
  DATING_NO_LOVE: 'DATING_NO_LOVE', // 'Hẹn hò nhưng không yêu'
  OFFICIAL_LOVE: 'OFFICIAL_LOVE',   // Verified mutual commitment
  GHOSTED_EXIT: 'GHOSTED_EXIT',     // Unmounted & memory freed
});

// 2. Allowed Deterministic State Transitions
export const ALLOWED_TRANSITIONS = Object.freeze({
  [PHASES.FRIENDS]: [PHASES.DATING_NO_LOVE, PHASES.OFFICIAL_LOVE, PHASES.GHOSTED_EXIT],
  [PHASES.DATING_NO_LOVE]: [PHASES.OFFICIAL_LOVE, PHASES.GHOSTED_EXIT],
  [PHASES.OFFICIAL_LOVE]: [PHASES.GHOSTED_EXIT],
  [PHASES.GHOSTED_EXIT]: [PHASES.FRIENDS],
});

export const initialState = {
  phase: PHASES.DATING_NO_LOVE,
  activeTarget: 'EM', // 'EM' | 'AI_DO'
  signals: [
    Object.freeze({
      id: 'init-em-100',
      actor: 'EM',
      label: 'Em cố trăm lần',
      steps: 100,
      multiplier: 0.1,
    }),
    Object.freeze({
      id: 'init-aido-1',
      actor: 'AI_DO',
      label: 'Ai đó một phần',
      steps: 1,
      multiplier: 50,
    }),
  ],
};

// 3. Immutable Reducer for FSM + Asymmetric Effort Action Logs
export function relationshipReducer(state, action) {
  switch (action.type) {
    case 'TRANSITION': {
      const nextPhase = action.payload;
      if (!ALLOWED_TRANSITIONS[state.phase]?.includes(nextPhase)) {
        return state;
      }
      return { ...state, phase: nextPhase };
    }

    case 'ADD_SIGNAL': {
      const steps = Number(action.payload.steps);
      const multiplier = Number(action.payload.multiplier);
      if (!Number.isFinite(steps) || steps <= 0 || !Number.isFinite(multiplier) || multiplier <= 0) {
        return state;
      }

      const newSignal = Object.freeze({
        id: crypto.randomUUID(),
        actor: action.payload.actor === 'AI_DO' ? 'AI_DO' : 'EM',
        label: String(action.payload.label || '').trim() || 'Tín hiệu nỗ lực',
        steps,
        multiplier,
      });

      return { ...state, signals: [...state.signals, newSignal] };
    }

    case 'SWITCH_TARGET': {
      const target = action.payload === 'AI_DO' ? 'AI_DO' : 'EM';
      return { ...state, activeTarget: target };
    }

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

// 4. Pure Derived State (Synchronous calculation in render pass — zero useEffect)
export function deriveEffortMetrics(state) {
  let emScore = 0;
  let aiDoScore = 0;

  for (const signal of state.signals) {
    const score = signal.steps * signal.multiplier;
    if (signal.actor === 'EM') emScore += score;
    if (signal.actor === 'AI_DO') aiDoScore += score;
  }

  const totalScore = emScore + aiDoScore;
  const emSharePercent = totalScore > 0 ? (emScore / totalScore) * 100 : 0;
  const aiDoSharePercent = totalScore > 0 ? (aiDoScore / totalScore) * 100 : 0;

  let redFlag = '';
  if (state.phase === PHASES.GHOSTED_EXIT) {
    redFlag = 'Đã thoát vòng lặp situationship (GHOSTED_EXIT) — giải phóng bộ nhớ an toàn.';
  } else if (state.phase === PHASES.DATING_NO_LOVE && aiDoScore > emScore) {
    redFlag = `RED FLAG: Hẹn hò nhưng không yêu! Điểm của Em (${emScore.toFixed(1)}) vẫn thua Ai Đó (${aiDoScore.toFixed(1)}).`;
  } else if (state.phase === PHASES.DATING_NO_LOVE) {
    redFlag = 'Cảnh báo: Đang ở trạng thái DATING_NO_LOVE (chưa có cam kết chính thức).';
  } else if (state.phase === PHASES.OFFICIAL_LOVE) {
    redFlag = 'Trạng thái an toàn: OFFICIAL_LOVE — cam kết hai chiều đã được xác nhận.';
  }

  return {
    emScore,
    aiDoScore,
    emSharePercent,
    aiDoSharePercent,
    isRedFlag: state.phase === PHASES.DATING_NO_LOVE && aiDoScore > emScore,
    redFlag,
  };
}
