import React, { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppCtx } from '../App';
import PatientCrud from './PatientCrud';
import { api } from '../services/api';

vi.mock('../services/api', () => ({
  api: {
    getPatients: vi.fn(),
    createPatient: vi.fn(),
    updatePatient: vi.fn(),
  },
}));

const initialPatients = [
  {
    id: 1,
    firstName: 'Laura',
    lastName: 'Martínez',
    universityId: 'MAT-001',
    email: 'laura@uni.edu.co',
    phone: '3001112233',
    status: 'ACTIVE',
  },
  {
    id: 2,
    firstName: 'Andrés',
    lastName: 'Torres',
    universityId: 'MAT-002',
    email: 'andres@uni.edu.co',
    phone: '3004445566',
    status: 'INACTIVE',
  },
];

function renderPatientCrud(showToast = vi.fn()) {
  function Wrapper() {
    const [patients, setPatients] = useState([]);
    return (
      <AppCtx.Provider value={{ patients, setPatients, showToast }}>
        <PatientCrud />
      </AppCtx.Provider>
    );
  }
  return render(<Wrapper />);
}

describe('PatientCrud', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getPatients.mockResolvedValue(initialPatients);
  });

  it('carga y filtra pacientes por búsqueda y estado', async () => {
    renderPatientCrud();

    expect(await screen.findByText('Laura Martínez')).toBeInTheDocument();
    expect(screen.getByText('Andrés Torres')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Buscar por nombre, matrícula o email/i);
    fireEvent.change(searchInput, { target: { value: 'MAT-001' } });

    expect(screen.getByText('Laura Martínez')).toBeInTheDocument();
    expect(screen.queryByText('Andrés Torres')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });
    fireEvent.change(screen.getByDisplayValue('Todos los estados'), { target: { value: 'INACTIVE' } });

    expect(screen.queryByText('Laura Martínez')).not.toBeInTheDocument();
    expect(screen.getByText('Andrés Torres')).toBeInTheDocument();
  });

  it('valida campos requeridos y registra un nuevo paciente', async () => {
    const showToast = vi.fn();
    const createdPatient = {
      id: 3,
      firstName: 'Sofía',
      lastName: 'Vega',
      universityId: 'MAT-003',
      email: 'sofia@uni.edu.co',
      phone: '3019998877',
      status: 'ACTIVE',
    };
    api.createPatient.mockResolvedValueOnce(createdPatient);

    renderPatientCrud(showToast);
    await screen.findByText('Laura Martínez');

    fireEvent.click(screen.getByRole('button', { name: /Nuevo paciente/i }));

    // Intentar guardar sin completar campos obligatorios
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(showToast).toHaveBeenCalledWith('Completa los campos requeridos.', 'error');
    expect(api.createPatient).not.toHaveBeenCalled();

    // Llenar formulario y registrar
    fireEvent.change(screen.getByPlaceholderText('Ej. María'), { target: { value: 'Sofía' } });
    fireEvent.change(screen.getByPlaceholderText('Ej. García'), { target: { value: 'Vega' } });
    fireEvent.change(screen.getByPlaceholderText('Ej. MAT-U12345'), { target: { value: 'MAT-003' } });
    fireEvent.change(screen.getByPlaceholderText('correo@uni.edu.co'), { target: { value: 'sofia@uni.edu.co' } });

    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));

    await waitFor(() => {
      expect(api.createPatient).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'Sofía',
          lastName: 'Vega',
          universityId: 'MAT-003',
          email: 'sofia@uni.edu.co',
        })
      );
    });

    expect(await screen.findByText('Sofía Vega')).toBeInTheDocument();
    expect(showToast).toHaveBeenCalledWith('Paciente registrado exitosamente.', 'success');
  });
});

