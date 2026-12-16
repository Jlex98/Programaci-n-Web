import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import { api } from './services/api';

vi.mock('./services/api', () => ({
  api: {
    getPatients: vi.fn(),
    getDoctors: vi.fn(),
    getOffices: vi.fn(),
    getAppointments: vi.fn(),
    getSpecialties: vi.fn(),
    getAppointmentTypes: vi.fn(),
  },
}));

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');

    api.getPatients.mockResolvedValue([]);
    api.getDoctors.mockResolvedValue([]);
    api.getOffices.mockResolvedValue([]);
    api.getAppointments.mockResolvedValue([]);
    api.getSpecialties.mockResolvedValue([]);
    api.getAppointmentTypes.mockResolvedValue([]);
  });

  it('carga los catálogos iniciales y permite alternar el modo oscuro', async () => {
    render(<App />);

    await waitFor(() => {
      expect(api.getPatients).toHaveBeenCalledTimes(1);
      expect(api.getDoctors).toHaveBeenCalledTimes(1);
      expect(api.getOffices).toHaveBeenCalledTimes(1);
      expect(api.getAppointments).toHaveBeenCalledTimes(1);
      expect(api.getSpecialties).toHaveBeenCalledTimes(1);
      expect(api.getAppointmentTypes).toHaveBeenCalledTimes(1);
    });

    const themeBtn = screen.getByTitle('Cambiar tema');
    fireEvent.click(themeBtn);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('umo-theme')).toBe('dark');

    fireEvent.click(themeBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
    expect(localStorage.getItem('umo-theme')).toBe('light');
  });

  it('navega entre vistas desde el menú lateral', async () => {
    render(<App />);

    await waitFor(() => {
      expect(api.getPatients).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Pacientes' }));

    expect(await screen.findByRole('button', { name: /Nuevo paciente/i })).toBeInTheDocument();
  });
});

