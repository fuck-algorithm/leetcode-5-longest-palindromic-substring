import { useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAnimationController } from './hooks/useAnimationController';
import { AlgorithmType } from './types';
import { DebugCodePanel } from './components/DebugCodePanel';
import { VisualizationCanvas } from './components/VisualizationCanvas';
import { useGitHubStars } from './hooks/useGitHubStars';
import { usePreferences } from './hooks/usePreferences';
import { createInputSubmission } from './utils/inputController';
import { CommunityBubble } from './components/CommunityBubble';
import './App.css';

function App() {
  return <HashRouter><Routes><Route path="/*" element={<AlgorithmPage />} /></Routes></HashRouter>;
}

function AlgorithmPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { state, initialize, play, pause, nextStep, prevStep, reset, goToStep, setSpeed: setPlaybackSpeed, getCurrentStep } = useAnimationController();
  const selectedAlgorithm: AlgorithmType = pathname === '/dp' ? 'dp' : 'center-expansion';
  const stars = useGitHubStars();
  const { preferences, setSpeed } = usePreferences();
  const [inputError, setInputError] = useState<string | null>(null);
  const [inputDraft, setInputDraft] = useState(state.input);

  useEffect(() => {
    if (state.algorithm !== selectedAlgorithm) initialize(state.input, selectedAlgorithm);
  }, [selectedAlgorithm, state.algorithm, state.input, initialize]);

  useEffect(() => setPlaybackSpeed(preferences.speed), [preferences.speed, setPlaybackSpeed]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); prevStep(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); nextStep(); }
      else if (event.key === ' ') {
        event.preventDefault();
        if (state.isPlaying) pause();
        else play();
      }
      else if (event.key.toLowerCase() === 'r') reset();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isPlaying, play, pause, nextStep, prevStep, reset]);

  const currentStep = getCurrentStep();
  const changeAlgorithm = (algorithm: AlgorithmType) => {
    navigate(algorithm === 'dp' ? '/dp' : '/center-expansion');
    initialize(state.input, algorithm);
  };
  const samples = ['babad', 'cbbd', 'racecar', 'abcba', 'noon'];
  const randomInput = () => {
    const alphabet = 'abcdefghij';
    const length = Math.floor(Math.random() * 6) + 4;
    return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  };
  const progress = state.steps.length > 1 ? state.currentStepIndex / (state.steps.length - 1) * 100 : 0;
  const submitInput = (value: string) => {
    const result = createInputSubmission(value, state.input);
    setInputDraft(value);
    setInputError(result.error);
    if (result.accepted) initialize(result.value, state.algorithm);
  };

  return (
    <div className="app-container">
      <header className="header">
        <a className="hot100-link" href="https://fuck-algorithm.github.io/leetcode-hot-100/" target="_blank" rel="noreferrer">← Hot 100</a>
        <a href="https://leetcode.cn/problems/longest-palindromic-substring/" target="_blank" rel="noreferrer" className="title-link">
          <span className="leetcode-badge">5</span>最长回文子串<span className="link-icon">↗</span>
        </a>
        <a href="https://github.com/fuck-algorithm/leetcode-5-longest-palindromic-substring" target="_blank" rel="noreferrer" className="github-link" aria-label="GitHub">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" /></svg>
        </a>
        <span className="github-stars" aria-label={`GitHub stars: ${stars}`}>★ {stars}</span>
      </header>

      <section className="input-toolbar" aria-label="输入与解法">
        <label htmlFor="problem-input">字符串</label>
        <input id="problem-input" className="input-field" value={inputDraft} onChange={event => submitInput(event.target.value)} aria-invalid={Boolean(inputError)} aria-describedby={inputError ? 'input-error' : undefined} />
        {inputError && <span id="input-error" className="input-error" role="alert">{inputError}</span>}
        <button className="random-btn" onClick={() => submitInput(randomInput())}>随机样例</button>
        <div className="sample-tags">{samples.map(sample => <button key={sample} className={`sample-tag ${state.input === sample ? 'active' : ''}`} onClick={() => submitInput(sample)}>{sample}</button>)}</div>
        <div className="algo-buttons">
          <button className={`algo-btn ${state.algorithm === 'dp' ? 'active' : ''}`} onClick={() => changeAlgorithm('dp')}>动态规划</button>
          <button className={`algo-btn ${state.algorithm === 'center-expansion' ? 'active' : ''}`} onClick={() => changeAlgorithm('center-expansion')}>中心扩散</button>
        </div>
      </section>

      <main className="main-content">
        <VisualizationCanvas step={currentStep} input={state.input} />
        <aside className="code-debug-area">
          <DebugCodePanel algorithm={state.algorithm} step={currentStep} input={state.input} />
          <section className="step-panel">
            <div className="step-header"><span className="step-title">最长回文子串</span><span className="step-count">{state.currentStepIndex + 1}/{state.steps.length}</span></div>
            <div className="result-box"><div className="result-value">{currentStep?.currentLongestPalindrome.text ?? '—'}</div><div className="result-info">长度 {currentStep?.currentLongestPalindrome.text.length ?? 0}</div></div>
          </section>
        </aside>
      </main>

      <footer className="controls">
        <button className="ctrl-btn" onClick={reset}>重置 <kbd className="shortcut">R</kbd></button>
        <button className="ctrl-btn" onClick={prevStep} disabled={state.currentStepIndex <= 0}>上一步 <kbd className="shortcut">←</kbd></button>
        <button className="ctrl-btn primary" onClick={state.isPlaying ? pause : play} disabled={!state.isPlaying && state.currentStepIndex >= state.steps.length - 1}>{state.isPlaying ? '暂停' : '播放'} <kbd className="shortcut">Space</kbd></button>
        <button className="ctrl-btn" onClick={nextStep} disabled={state.currentStepIndex >= state.steps.length - 1}>下一步 <kbd className="shortcut">→</kbd></button>
        <input type="range" className="full-width-progress" min="0" max={Math.max(0, state.steps.length - 1)} value={state.currentStepIndex} onChange={event => goToStep(Number(event.target.value))} aria-label="演示进度" style={{ '--progress': `${progress}%` } as React.CSSProperties} />
        <span className="control-step">{state.currentStepIndex + 1}/{state.steps.length}</span>
        <label className="speed-control">速度 <input type="range" min="0.5" max="3" step="0.5" value={preferences.speed} onChange={event => { const speed = Number(event.target.value); setPlaybackSpeed(speed); setSpeed(speed); }} /> {preferences.speed}x</label>
      </footer>
      <CommunityBubble />
    </div>
  );
}

export default App;
