import React from 'react';
import VerificationForm from '../../components/VerificationForm/VerificationForm';
import AuthLayout from '../../components/Shared/AuthLayout/Authlayout';

export default function Page() {
 return (
   <AuthLayout>
     <VerificationForm />
   </AuthLayout>
 );
}
