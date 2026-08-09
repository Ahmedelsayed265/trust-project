'use client';

import { LoginCredentialsStep } from '@/features/auth/components/login-credentials-step';
import { LoginTwoFactorStep } from '@/features/auth/components/login-two-factor-step';
import { useLoginForm } from '@/features/auth/hooks/use-login-form';

export function LoginForm() {
  const {
    form,
    pending,
    step,
    twoFactorCode,
    setTwoFactorCode,
    submitCredentials,
    submitTwoFactor,
    backToCredentials,
  } = useLoginForm();

  if (step === 'two-factor') {
    return (
      <LoginTwoFactorStep
        email={form.getValues('email')}
        code={twoFactorCode}
        pending={pending}
        onCodeChange={setTwoFactorCode}
        onSubmit={submitTwoFactor}
        onBack={backToCredentials}
      />
    );
  }

  return (
    <LoginCredentialsStep
      form={form}
      pending={pending}
      onSubmit={submitCredentials}
    />
  );
}
