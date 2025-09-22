import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import axios from 'axios';
import { vi } from 'vitest';

vi.mock('axios');

describe('Dashboard Component', () => {
  beforeEach(() => {
    localStorage.setItem('token', 'test-token');
    axios.get.mockResolvedValueOnce({
      data: {
        store: [
          { id: 1, name: 'Presentation 1', description: 'Description 1', slides: [{}], thumbnail: null },
          { id: 2, name: 'Presentation 2', description: 'Description 2', slides: [{}], thumbnail: null }
        ]
      }
    });
  });

  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should show modal to create new presentation', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/Create new Presentation/i));

    const modalHeader = screen.getAllByText(/Create New Presentation/i)[1];
    expect(modalHeader).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter presentation name/i)).toBeInTheDocument();
  });

  it('should display error message modal if presentation name is empty', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/Create new Presentation/i));
    fireEvent.click(screen.getAllByText(/Create/i)[1]);

    const closeButton = screen.getByText(/Close/i);
    expect(closeButton).toBeInTheDocument();
    fireEvent.click(closeButton);
    expect(screen.queryByText(/Please enter a valid name./i)).not.toBeInTheDocument();
  });

  it('should logout successfully and remove token from localStorage', async () => {
    axios.post.mockResolvedValueOnce({ status: 200 });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/Logout/i));

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBeNull();
      expect(window.location.pathname).toBe('/');
    });
  });
});
