import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AtriumFallback } from './AtriumFallback';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Gracefully fall back to the architectural SVG atrium
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <AtriumFallback animated />;
    }
    return this.props.children;
  }
}
