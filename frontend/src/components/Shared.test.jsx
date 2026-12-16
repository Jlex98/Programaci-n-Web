import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Badge, KPICard, EmptyState, ToastContainer, Modal } from './Shared';

describe('Shared UI Components', () => {
  describe('Badge', () => {
    it.each([
      ['SCHEDULED', 'Programada'],
      ['CONFIRMED', 'Confirmada'],
      ['COMPLETED', 'Completada'],
      ['CANCELLED', 'Cancelada'],
      ['NO_SHOW', 'No asistió'],
      ['ACTIVE', 'Activo'],
      ['INACTIVE', 'Inactivo'],
      ['AVAILABLE', 'Disponible'],
      ['UNDER_MAINTENANCE', 'Mantenimiento'],
    ])('renderiza la etiqueta "%s" como "%s"', (status, expectedLabel) => {
      render(<Badge status={status} />);
      expect(screen.getByText(expectedLabel)).toBeInTheDocument();
    });

    it('muestra el código literal si el estado no está mapeado', () => {
      render(<Badge status="CUSTOM_STATUS" />);
      expect(screen.getByText('CUSTOM_STATUS')).toBeInTheDocument();
    });
  });

  describe('KPICard', () => {
    it('muestra título, valor y subtítulo', () => {
      render(<KPICard icon="people" label="Pacientes activos" value={42} sub="de 50 registrados" />);
      expect(screen.getByText('Pacientes activos')).toBeInTheDocument();
      expect(screen.getByText('42')).toBeInTheDocument();
      expect(screen.getByText('de 50 registrados')).toBeInTheDocument();
    });
  });

  describe('EmptyState', () => {
    it('renderiza título y mensaje personalizado', () => {
      render(<EmptyState icon="event_busy" title="Sin citas hoy" message="No hay citas programadas." />);
      expect(screen.getByText('Sin citas hoy')).toBeInTheDocument();
      expect(screen.getByText('No hay citas programadas.')).toBeInTheDocument();
    });
  });

  describe('ToastContainer', () => {
    it('muestra las notificaciones y permite cerrarlas', () => {
      const removeToast = vi.fn();
      const toasts = [
        { id: 1, message: 'Paciente guardado', type: 'success' },
        { id: 2, message: 'Error de validación', type: 'error' },
      ];

      render(<ToastContainer toasts={toasts} removeToast={removeToast} />);

      expect(screen.getByText('Paciente guardado')).toBeInTheDocument();
      expect(screen.getByText('Error de validación')).toBeInTheDocument();

      const closeButtons = screen.getAllByRole('button');
      fireEvent.click(closeButtons[0]);
      expect(removeToast).toHaveBeenCalledWith(1);
    });
  });

  describe('Modal', () => {
    it('no renderiza contenido cuando isOpen es false', () => {
      render(
        <Modal isOpen={false} onClose={vi.fn()} title="Mi Modal">
          <p>Contenido oculto</p>
        </Modal>
      );
      expect(screen.queryByText('Mi Modal')).not.toBeInTheDocument();
    });

    it('renderiza título, contenido y ejecuta onClose al cerrar', () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Nuevo registro">
          <p>Formulario</p>
        </Modal>
      );

      expect(screen.getByText('Nuevo registro')).toBeInTheDocument();
      expect(screen.getByText('Formulario')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button'));
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});

