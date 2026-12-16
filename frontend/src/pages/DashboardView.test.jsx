import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppCtx } from '../App';
import DashboardView from './DashboardView';

function renderDashboard(overrides = {}) {
  const ctx = {
    appointments: [],
    patients: [],
    doctors: [],
    offices: [],
    loading: false,
    setView: vi.fn(),
    ...overrides,
  };

  return {
    ctx,
    ...render(
      <AppCtx.Provider value={ctx}>
        <DashboardView />
      </AppCtx.Provider>
    ),
  };
}

describe('DashboardView', () => {
  it('calcula y muestra los KPIs principales y citas de hoy', () => {
    const today = new Date().toISOString().split('T')[0];

    renderDashboard({
      patients: [
        { id: 1, status: 'ACTIVE' },
        { id: 2, status: 'ACTIVE' },
        { id: 3, status: 'INACTIVE' },
      ],
      doctors: [{ id: 1 }, { id: 2 }],
      offices: [{ id: 1 }],
      appointments: [
        {
          id: 10,
          patientFullName: 'María López',
          doctorFullName: 'Dr. Gómez',
          startAt: `${today}T09:30:00`,
          status: 'CONFIRMED',
        },
        {
          id: 11,
          patientFullName: 'Juan Díaz',
          doctorFullName: 'Dra. Silva',
          startAt: '2026-01-10T11:00:00',
          status: 'SCHEDULED',
        },
        {
          id: 12,
          patientFullName: 'Pedro Ruiz',
          doctorFullName: 'Dr. Gómez',
          startAt: '2026-01-11T15:00:00',
          status: 'CANCELLED',
        },
      ],
    });

    expect(screen.getByText('Pacientes activos')).toBeInTheDocument();
    expect(screen.getByText('de 3 registrados')).toBeInTheDocument();
    expect(screen.getByText('programadas para hoy')).toBeInTheDocument();
    expect(screen.getByText('1 citas programadas')).toBeInTheDocument();
    expect(screen.getAllByText('María López').length).toBeGreaterThan(0);
    expect(screen.getAllByText('09:30').length).toBeGreaterThan(0);
  });

  it('muestra estados vacíos cuando no hay citas registradas', () => {
    renderDashboard();
    expect(screen.getByText('Sin citas hoy')).toBeInTheDocument();
    expect(screen.getByText('Sin citas registradas')).toBeInTheDocument();
  });

  it('navega a la vista de citas al pulsar "Ver todas"', () => {
    const setView = vi.fn();
    renderDashboard({ setView });

    fireEvent.click(screen.getByRole('button', { name: /Ver todas/i }));
    expect(setView).toHaveBeenCalledWith('appointments');
  });
});

