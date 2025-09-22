//Login interface
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100vw;
  background-color: #f0f0f0;
`;

const Title = styled.h1`
  font-size: 5rem;
  margin-bottom: 2rem;
  color: #888888;
`;

const Subtitle = styled.h2`
  font-size: 3rem;
  font-weight: 300;
  color: #a7aaa9;
  margin-top: 0;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
  max-width: 40rem;
  min-width: 30rem;
  padding: 5rem 3rem;
  border-radius: 1rem;
  background-color: white;
`;

const Input = styled.input`
  font-size: 2rem;
  padding: 1.5rem;
  border: 1px solid #ccc;
  border-radius: 0.7rem;
`;

const Button = styled.button`
  font-size: 2rem;
  padding: 1.5rem;
  background-color: green;
  color: white;
  border: none;
  border-radius: 0.7rem;
  cursor: pointer;

  &:hover {
    background-color: #45a049;
  }
`;

const Error = styled.p`
  color: red;
`;

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  //If the login is successful, redirect to the `/dashboard` page; if the login fails, display the reason for the failure on the interface.
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5005/admin/auth/login',
        { email, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      if (response.status === 200) {
        localStorage.setItem('token', response.data.token);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error);
    }
  };

  return (
    <Container>
      <Title>Welcome back!</Title>
      <Subtitle>Let&apos;s get you signed in</Subtitle>
      <Form onSubmit={handleLogin}>
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <Error>{error}</Error>}
        <Button type="submit">login</Button>
      </Form>
    </Container>
  );
};

export default Login;