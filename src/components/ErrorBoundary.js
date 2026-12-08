import React from 'react';

/**
 * Atrapa errores de dibujo en sus hijos para que una falla no cierre la app.
 * - fallback: elemento a mostrar, o función (reset) => elemento para poder reintentar.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
    this.reset = () => this.setState({ failed: false });
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    if (this.props.onError) this.props.onError();
  }

  render() {
    if (this.state.failed) {
      const { fallback } = this.props;
      if (typeof fallback === 'function') return fallback(this.reset);
      return fallback ?? null;
    }
    return this.props.children;
  }
}
