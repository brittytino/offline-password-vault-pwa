import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader } from './ui/kit';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Loader label="Opening up…" className="min-h-[70vh] justify-center" />
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/unlock" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;