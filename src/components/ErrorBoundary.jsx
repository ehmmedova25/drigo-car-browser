import { Component } from 'react';
import styles from './ErrorBoundary.module.css';

// Must be a class component — componentDidCatch/getDerivedStateFromError
// have no hook equivalent. Catches render-time errors anywhere below it in
// the tree (not errors inside event handlers or the mock API's own
// promise rejections, which are already handled by each page's own
// loading/error/retry state).
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled error in the app tree:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className={styles.boundary} role="alert">
          <p className={styles.title}>Something went wrong.</p>
          <p className={styles.message}>{this.state.error.message}</p>
          <button type="button" onClick={this.handleReset}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
