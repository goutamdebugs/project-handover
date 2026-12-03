import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import type { JSX } from 'react/jsx-runtime';

export const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
    const { islogin } = useSelector((state: RootState) => state.auth);
    
    if (!islogin) return <Navigate to="/" replace />;
    
    return children; 
};

export const PublicRoute = ({ children }: { children: JSX.Element }) => {
    const { islogin } = useSelector((state: RootState) => state.auth);
    
    if (islogin) return <Navigate to="/dashboard" replace />;
    
    return children; 
};