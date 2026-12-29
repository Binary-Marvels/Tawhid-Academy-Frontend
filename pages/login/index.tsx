import React from 'react';
import AuthLayout from '../../components/Shared/AuthLayout/Authlayout';
import LoginForm from '../../components/LoginForm/LoginForm';

function Index() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}

export default Index;
