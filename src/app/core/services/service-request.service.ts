import { Injectable, inject } from '@angular/core';
import { ServiceRequest, ServiceType } from '../models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ServiceRequestService {
  private api = inject(ApiService);

  async getServiceTypes(): Promise<ServiceType[]> {
    return this.api.get<ServiceType[]>('service-types');
  }

  async getAllServiceTypes(): Promise<ServiceType[]> {
    return this.api.get<ServiceType[]>('service-types/all');
  }

  async getMyRequests(): Promise<ServiceRequest[]> {
    return this.api.get<ServiceRequest[]>('service-requests');
  }

  async getAllRequests(): Promise<ServiceRequest[]> {
    return this.api.get<ServiceRequest[]>('service-requests/all');
  }

  async getRequestById(id: string): Promise<ServiceRequest | null> {
    try {
      return await this.api.get<ServiceRequest>(`service-requests/${id}`);
    } catch {
      return null;
    }
  }

  async createRequest(params: {
    brand: string;
    model: string;
    serviceTypeId: string;
    issueDescription: string;
    scheduledDate: string;
    scheduledSlot: string;
    addressId: string;
    estimatedPrice: number;
  }): Promise<{ requestId: string | null; error: string | null }> {
    try {
      const result = await this.api.post<{ id: string; request_number: string }>('service-requests', {
        brand: params.brand,
        model: params.model,
        serviceTypeId: params.serviceTypeId,
        issueDescription: params.issueDescription,
        scheduledDate: params.scheduledDate,
        scheduledSlot: params.scheduledSlot,
        addressId: params.addressId,
        estimatedPrice: params.estimatedPrice
      });
      return { requestId: result.id, error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to create service request';
      return { requestId: null, error: msg };
    }
  }

  async updateRequestStatus(
    id: string,
    status: ServiceRequest['status'],
    updates: {
      technicianName?: string;
      technicianPhone?: string;
      finalPrice?: number;
      adminNotes?: string;
    } = {}
  ): Promise<{ error: string | null }> {
    try {
      await this.api.put(`service-requests/${id}`, {
        status,
        technicianName: updates.technicianName,
        technicianPhone: updates.technicianPhone,
        finalPrice: updates.finalPrice,
        adminNotes: updates.adminNotes
      });
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update service request';
      return { error: msg };
    }
  }

  async createServiceType(st: Partial<ServiceType>): Promise<{ error: string | null }> {
    try {
      await this.api.post('service-types', st);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to create service type';
      return { error: msg };
    }
  }

  async updateServiceType(id: string, st: Partial<ServiceType>): Promise<{ error: string | null }> {
    try {
      await this.api.put(`service-types/${id}`, st);
      return { error: null };
    } catch (err) {
      const msg = (err as { error?: { message?: string } })?.error?.message ?? 'Failed to update service type';
      return { error: msg };
    }
  }
}
