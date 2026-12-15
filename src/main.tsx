import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { MotionConfig } from 'framer-motion';
import './styles.css';
class ErrorBoundary extends Component<{ children: ReactNode }, { error: string }> {
  state = { error: '' };
  static getDerivedStateFromError(e: Error) {
    return { error: e.message };
  }
  render() {
    if (this.state.error)
      return (
        <main className="fatal-error">
          <h1>The Oracle lost her place.</h1>
          <p>Your saved quest is still in your browser or private room. Refresh to reconnect.</p>
          <pre>{this.state.error}</pre>
          <button onClick={() => location.reload()}>Return to the quest</button>
        </main>
      );
    return this.props.children;
  }
}
createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </ErrorBoundary>,
);
