import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../contexts/authContext';
import { Form, type FormFieldConfig } from '../../components/Form';

type LoginFormValues = {
  email: string;
  password: string;
};

const Container = styled.div`
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  flex-direction: column;
  transition: background-color 0.3s ease, color 0.3s ease;
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem;
  width: 100%;
  box-sizing: border-box;
`;

const FormWrapper = styled.div`
  margin-top: 5rem;
  width: 100%;
  max-width: 400px;
  display: flex;
  justify-content: center;
`;

const LoadingTitle = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  text-align: center;
  margin: 5rem 0 0.5rem 0;
  color: ${({ theme }) => theme.colors.text};
`;

const loginFields: FormFieldConfig[] = [
  {
    name: 'email',
    label: 'E-mail',
    type: 'email',
    placeholder: 'admin@finman.com',
    required: true,
  },
  {
    name: 'password',
    label: 'Senha',
    type: 'password',
    placeholder: '••••••••',
    required: true,
  },
];

export function Login() {
  const { login, isLoading, isAuthenticated } = useAuth();

  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  function handleChange(name: keyof LoginFormValues, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleLogin(formValues: LoginFormValues) {
    setError('');
    setIsSubmitting(true);

    try {
      await login({
        email: formValues.email,
        password: formValues.password,
      });
    } catch (err: any) {
      console.error(err);
      const message =
        err.response?.data?.message || 'Erro ao conectar com o servidor.';
      setError(Array.isArray(message) ? message[0] : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <Container>
        <MainContent>
          <LoadingTitle>Carregando...</LoadingTitle>
        </MainContent>
      </Container>
    );
  }

  return (
    <Container>
      <MainContent>
        <FormWrapper>
          <Form
            title="Acesso Administrativo"
            fields={loginFields}
            values={values}
            onChange={handleChange}
            onSubmit={handleLogin}
            submitLabel="Entrar"
            submittingLabel="Entrando..."
            isSubmitting={isSubmitting}
            error={error}
          />
        </FormWrapper>
      </MainContent>
    </Container>
  );
}