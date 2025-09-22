//This is Welcome to Presto interface, users can navigate to the login page or the register page.
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #f0f0f0;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const LeftSection = styled.div`
  flex: 4;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 0 0 4rem;
  background-color: #673ab7;
  color: white;
  flex-shrink: 1;

  @media (max-width: 768px) {
    flex: 1;
    padding: 0 1.5rem;
    align-items: center;
  }
`;

const RightSection = styled.div`
  flex: 6;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  @media (max-width: 768px) {
    flex: 1;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 3rem;
  margin-top: 3rem;

  @media (max-width: 768px) {
    flex-direction: column;
    margin-top: 2rem;
  }
`;

const StyledLink = styled(Link)`
  text-decoration: none;
  color: black;
  font-weight: bold;
  font-size: 2rem;
  padding: 1rem 1.5rem;
  border: 1px solid black;
  border-radius: 0.6rem;
  text-align: center;
  flex: 1;

  &:hover {
    background-color: #d1c4e9;
    color: white;
  }

  @media (max-width: 768px) {
    max-width: 70%;
    font-size: 2rem;
    padding: 0.6rem 1.5rem;
  }
`;

const Title = styled.h1`
  font-size: 6rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    font-size: 3.5rem;
  }
`;

const Subtitle = styled.h2`
  font-size: 3rem;
  font-weight: 300;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const LandingPage = () => (
  <Container>
    <LeftSection>
      <Title>Make better presentations</Title>
      <Subtitle>Create exceptional slide decks with ease!</Subtitle>
    </LeftSection>

    <RightSection>
      <Title>Welcome to Presto</Title>
      <ButtonContainer>
        <StyledLink to="/login">Login</StyledLink>
        <StyledLink to="/register">Register</StyledLink>
      </ButtonContainer>
    </RightSection>
  </Container>
);

export default LandingPage;
