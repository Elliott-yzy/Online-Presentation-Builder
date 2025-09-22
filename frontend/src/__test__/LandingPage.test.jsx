import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';

describe('LandingPage Component', () => {
  it('should render the titles and subtitles correctly', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Make better presentations/i)).toBeInTheDocument();
    expect(screen.getByText(/Create exceptional slide decks with ease!/i)).toBeInTheDocument();
    expect(screen.getByText(/Welcome to Presto/i)).toBeInTheDocument();
  });

  it('should render login and register buttons with correct links', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    const loginButton = screen.getByText(/Login/i);
    const registerButton = screen.getByText(/Register/i);

    expect(loginButton).toBeInTheDocument();
    expect(registerButton).toBeInTheDocument();
    expect(loginButton.closest('a')).toHaveAttribute('href', '/login');
    expect(registerButton.closest('a')).toHaveAttribute('href', '/register');
  });

  it('should have responsive styles applied', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    const leftSection = screen.getByText(/Make better presentations/i).parentElement;
    const rightSection = screen.getByText(/Welcome to Presto/i).parentElement;

    expect(leftSection).toBeInTheDocument();
    expect(rightSection).toBeInTheDocument();

    expect(leftSection).toHaveStyle('flex: 4');
    expect(rightSection).toHaveStyle('flex: 6');
  });
});
