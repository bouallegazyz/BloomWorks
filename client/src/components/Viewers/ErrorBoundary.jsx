import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-ink-soft text-center">
          <span className="text-muse">Impossible de charger le visuel 3D.</span>
        </div>
      );
    }
    return this.props.children;
  }
}