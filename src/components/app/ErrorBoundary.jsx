import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('TravelHub UI error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="app-alert app-alert--error" role="alert" style={{ margin: '1rem 0' }}>
          <strong>Error en la interfaz:</strong> {this.state.error.message}
          <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Recarga la página (Ctrl+F5). Si persiste, revisa la consola del navegador (F12).
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
