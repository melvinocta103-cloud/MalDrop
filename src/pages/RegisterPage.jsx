// FILE: src/pages/RegisterPage.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RegisterPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/login', {
      replace: true,
      state: { message: 'Enter your phone number to create an account or sign in.' },
    });
  }, [navigate]);

  return null;
};

export default RegisterPage;
