import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || '예기치 않은 오류가 발생했습니다.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      let friendlyMessage = '화면을 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
      if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendlyMessage = '권한이 부족하여 요청을 처리할 수 없습니다. 관리자 계정으로 로그인되어 있는지 확인해 주세요.';
      } else if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyMessage = '일일 데이터베이스 사용량 한도에 도달했습니다. 내일(태평양 표준시 자정) 초기화됩니다.';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#0B0E14] px-6">
          <div className="max-w-md w-full bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
            <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              일시적인 오류가 발생했습니다
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              다시 불러오기
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
