//Register interface
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
  font-size: 4rem;
  margin-bottom: 1.5rem;
  color: #888888;
`;

const Subtitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 300;
  color: #a7aaa9;
  margin-top: 0;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 40rem;
  min-width: 30rem;
  padding: 3rem 2rem;
  border-radius: 1rem;
  background-color: white;
`;

const Input = styled.input`
  font-size: 2rem;
  padding: 1.2rem;
  border: 1px solid #ccc;
  border-radius: 0.7rem;
`;

const Button = styled.button`
  font-size: 2rem;
  padding: 1rem 2rem;
  background-color: green;
  color: white;
  border: none;
  border-radius: 0.7rem;
  cursor: pointer;
  margin-bottom: 0;
  max-width: 70%;
  margin: auto;

  &:hover {
    background-color: #45a049;
  }
`;

const Error = styled.p`
  color: red;
`;

const SmallText = styled.p`
  font-size: 1.2rem;
  color: #555;
  margin-top: 1rem;
  text-align: center;
`;

const StyledLink = styled(Link)`
  color: blue;
  text-decoration: none;
  margin-left: 0.5rem;

  &:hover {
    text-decoration: underline;
  }
`;

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:5005/admin/auth/register',
        { email, password, name }
      );
      if (response.status === 200) {
        localStorage.setItem('token', response.data.token);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Try again.');
    }
  };

  return (
    <Container>
      <Title>Create an Account</Title>
      <Subtitle>Register to get started</Subtitle>
      <Form onSubmit={handleRegister}>
        <Input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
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
        <Input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        {error && <Error>{error}</Error>}
        <Button type="submit">register</Button>
        <SmallText>
          Already have an account?
          <StyledLink to="/Login">Back to login</StyledLink>
        </SmallText>
      </Form>
    </Container>
  );
};

export default Register;
