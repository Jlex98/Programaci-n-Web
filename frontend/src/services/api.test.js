import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api } from './api';

describe('API REST client (api.js)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('realiza peticiones GET y parsea JSON correctamente', async () => {
    const mockPatients = [{ id: 1, firstName: 'Ana', lastName: 'Pérez' }];
    global.fetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => mockPatients,
    });

    const result = await api.getPatients();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/patients',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
      })
    );
    expect(result).toEqual(mockPatients);
  });

  it('envía payload serializado en peticiones POST y PUT', async () => {
    const payload = { firstName: 'Carlos', lastName: 'Ruiz', universityId: 'U-100', email: 'c@uni.edu' };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ id: 10, ...payload }),
    });

    const created = await api.createPatient(payload);

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/patients',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(payload),
      })
    );
    expect(created.id).toBe(10);
  });

  it('maneja respuestas exitosas sin cuerpo JSON (ej. confirmAppointment)', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => null },
    });

    const result = await api.confirmAppointment(42);

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/appointments/42/confirm',
      expect.objectContaining({ method: 'PUT' })
    );
    expect(result).toBeNull();
  });

  it('propaga errores estructurados de Spring Boot con status y details', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      headers: { get: () => 'application/json' },
      json: async () => ({
        message: 'El consultorio ya está ocupado en ese horario',
        details: { officeId: 3 },
      }),
    });

    await expect(api.createAppointment({ officeId: 3 })).rejects.toMatchObject({
      message: 'El consultorio ya está ocupado en ese horario',
      status: 409,
      details: { officeId: 3 },
    });
  });

  it('usa mensaje genérico cuando el servidor falla sin body JSON', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      headers: { get: () => 'text/plain' },
    });

    await expect(api.getDoctors()).rejects.toMatchObject({
      message: 'Error de servidor (500)',
      status: 500,
    });
  });

  it('construye correctamente query params para disponibilidad y reportes', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => [],
    });

    await api.getAvailability(5, '2026-06-10', 30);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/availability/doctors/5?date=2026-06-10&durationMinutes=30',
      expect.any(Object)
    );

    await api.getOfficeOccupancy('2026-06-01', '2026-06-30');
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/reports/office-occupancy?from=2026-06-01&to=2026-06-30',
      expect.any(Object)
    );
  });
});

