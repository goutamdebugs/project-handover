import { Component, type ErrorInfo, type ReactNode } from 'react';
import { store } from '../../redux/store';
import { setError } from '../../redux/slice/errorSlice';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught component error:", error, errorInfo);
        
        store.dispatch(setError({ 
            isError: true, 
            errorMessage: error.message || "A component crashed unexpectedly!" 
        }));
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
                    <div className="bg-gray-800 p-8 rounded-lg border border-gray-700 text-center max-w-md w-full shadow-2xl">
                        <h1 className="text-3xl font-bold text-red-500 mb-4">Oops!</h1>
                        <p className="text-gray-300 mb-6">Something went wrong while rendering this page.</p>
                        <button 
                            onClick={() => window.location.reload()}
                            className="bg-blue-600 px-6 py-2 rounded-md hover:bg-blue-700 transition font-medium"
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;