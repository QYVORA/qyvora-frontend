import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * RegisterPage now redirects to LoginPage with the registration form.
 * The unified auth experience is handled in LoginPage with a toggle.
 */
const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    navigate(`/login${location.search}`, { replace: true, state: { authMode: 'register' } });
  }, [navigate, location.search]);

  return null;
};

export default RegisterPage;
