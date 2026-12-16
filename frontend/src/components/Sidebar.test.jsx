import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Sidebar from './Sidebar';

describe('Sidebar', () => {
  it('renderiza todas las secciones de navegación del sistema UMO', () => {
    render(<Sidebar current="dashboard" onNavigate={vi.fn()} mobileOpen={false} onOverlayClick={vi.fn()} />);

    const expectedItems = [
      'Dashboard',
      'Pacientes',
      'Doctores',
      'Catálogo',
      'Consultorios',
      'Disponibilidad',
      'Citas',
      'Reportes',
    ];

    expectedItems.forEach((label) => {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    });
  });

  it('llama a onNavigate con el id correspondiente al hacer clic', () => {
    const onNavigate = vi.fn();
    render(<Sidebar current="dashboard" onNavigate={onNavigate} mobileOpen={false} onOverlayClick={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Pacientes' }));
    expect(onNavigate).toHaveBeenCalledWith('patients');

    fireEvent.click(screen.getByRole('button', { name: 'Reportes' }));
    expect(onNavigate).toHaveBeenCalledWith('reports');
  });

  it('muestra el overlay móvil cuando mobileOpen es true y responde al clic', () => {
    const onOverlayClick = vi.fn();
    const { container } = render(
      <Sidebar current="dashboard" onNavigate={vi.fn()} mobileOpen={true} onOverlayClick={onOverlayClick} />
    );

    const overlay = container.querySelector('.sidebar-overlay.visible');
    expect(overlay).toBeInTheDocument();

    fireEvent.click(overlay);
    expect(onOverlayClick).toHaveBeenCalledTimes(1);
  });
});

