import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CarrierFallback } from './CarrierFallback';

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
      return this.props.fallback ?? <CarrierFallback animated />;
    }
    return this.props.children;
  }
}
