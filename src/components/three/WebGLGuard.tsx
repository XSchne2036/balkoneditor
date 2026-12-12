import { Component, type ReactNode } from 'react';
import { useTranslation } from '@/lib/i18n';

const Fallback = () => {
  const { t } = useTranslation();
  return (
    <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
      {t('Die 3D-Vorschau kann in diesem Browser nicht angezeigt werden. Bitte Hardwarebeschleunigung aktivieren oder die Seite neu laden.')}
    </div>
  );
};

export const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

export class WebGLGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: typeof document !== 'undefined' && !hasWebGL() };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('3D preview unavailable:', error);
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}
