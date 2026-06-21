import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ServiceRequestService } from '../../../core/services/service-request.service';
import { ToastService } from '../../../core/services/toast.service';
import { ServiceRequest } from '../../../core/models';

@Component({
  selector: 'app-admin-services',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div>
      <h4 class="fw-bold mb-4">Service Requests</h4>

      <div class="card border-0 shadow-sm mb-3">
        <div class="card-body py-2">
          <div class="d-flex gap-2 align-items-center flex-wrap">
            <select class="form-select form-select-sm" style="width:auto;" [(ngModel)]="statusFilter" (change)="filterRequests()">
              <option value="">All Statuses</option>
              <option value="booked">Booked</option>
              <option value="technician_assigned">Technician Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="at_service_center">At Service Center</option>
              <option value="completed">Completed</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <span class="text-muted small">{{ filtered().length }} requests</span>
          </div>
        </div>
      </div>

      <div class="card border-0 shadow-sm">
        <div class="card-body p-0">
          @if (loading()) {
            <div class="text-center p-4"><div class="spinner-border text-success"></div></div>
          } @else {
            @for (req of filtered(); track req.id) {
              <div class="p-3 border-bottom">
                <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                  <div>
                    <div class="fw-bold small">{{ req.request_number }}</div>
                    <div class="text-muted small">{{ req.brand }} {{ req.model }} · {{ req.service_type?.name }}</div>
                    <div class="text-muted" style="font-size:11px;">{{ req.created_at | date:'dd MMM yyyy' }}</div>
                  </div>
                  <div class="d-flex flex-column align-items-end gap-2">
                    <select class="form-select form-select-sm"
                      [value]="req.status"
                      (change)="onStatusChange(req.id, $event)"
                      style="width:auto;font-size:11px;">
                      <option value="booked">Booked</option>
                      <option value="technician_assigned">Technician Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="at_service_center">At Service Center</option>
                      <option value="completed">Completed</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                @if (editingId() === req.id) {
                  <div class="bg-light rounded p-3 mt-2">
                    <div class="row g-2">
                      <div class="col-md-4">
                        <input class="form-control form-control-sm" [(ngModel)]="editTechName" placeholder="Technician Name">
                      </div>
                      <div class="col-md-4">
                        <input class="form-control form-control-sm" [(ngModel)]="editTechPhone" placeholder="Technician Phone">
                      </div>
                      <div class="col-md-4">
                        <input type="number" class="form-control form-control-sm" [(ngModel)]="editFinalPrice" placeholder="Final Price">
                      </div>
                      <div class="col-12">
                        <textarea class="form-control form-control-sm" [(ngModel)]="editAdminNotes" rows="2" placeholder="Admin notes..."></textarea>
                      </div>
                      <div class="col-12 d-flex gap-2">
                        <button class="btn btn-success btn-sm" (click)="saveEdit(req.id)">Save</button>
                        <button class="btn btn-outline-secondary btn-sm" (click)="editingId.set(null)">Cancel</button>
                      </div>
                    </div>
                  </div>
                } @else {
                  <button class="btn btn-outline-secondary btn-sm mt-1" (click)="startEdit(req)">
                    <i class="bi bi-pencil me-1"></i>Update Details
                  </button>
                }

                @if (req.technician_name) {
                  <div class="small text-muted mt-1">
                    <i class="bi bi-person-check me-1"></i>{{ req.technician_name }} · {{ req.technician_phone }}
                  </div>
                }
              </div>
            }
          }
        </div>
      </div>
    </div>
  `
})
export class AdminServicesComponent implements OnInit {
  private svcSvc = inject(ServiceRequestService);
  private toast = inject(ToastService);

  requests = signal<ServiceRequest[]>([]);
  filtered = signal<ServiceRequest[]>([]);
  loading = signal(true);
  statusFilter = '';
  editingId = signal<string | null>(null);
  editTechName = '';
  editTechPhone = '';
  editFinalPrice: number | null = null;
  editAdminNotes = '';

  async ngOnInit(): Promise<void> {
    const reqs = await this.svcSvc.getAllRequests();
    this.requests.set(reqs);
    this.filtered.set(reqs);
    this.loading.set(false);
  }

  filterRequests(): void {
    if (!this.statusFilter) {
      this.filtered.set(this.requests());
    } else {
      this.filtered.set(this.requests().filter(r => r.status === this.statusFilter));
    }
  }

  onStatusChange(id: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.updateStatus(id, status);
  }

  async updateStatus(id: string, status: string): Promise<void> {
    const { error } = await this.svcSvc.updateRequestStatus(id, status as ServiceRequest['status']);
    if (error) { this.toast.error(error); return; }
    this.requests.update(list => list.map(r => r.id === id ? { ...r, status: status as ServiceRequest['status'] } : r));
    this.filterRequests();
    this.toast.success('Status updated');
  }

  startEdit(req: ServiceRequest): void {
    this.editingId.set(req.id);
    this.editTechName = req.technician_name ?? '';
    this.editTechPhone = req.technician_phone ?? '';
    this.editFinalPrice = req.final_price ?? null;
    this.editAdminNotes = req.admin_notes ?? '';
  }

  async saveEdit(id: string): Promise<void> {
    const req = this.requests().find(r => r.id === id);
    if (!req) return;
    const { error } = await this.svcSvc.updateRequestStatus(id, req.status, {
      technicianName: this.editTechName || undefined,
      technicianPhone: this.editTechPhone || undefined,
      finalPrice: this.editFinalPrice ?? undefined,
      adminNotes: this.editAdminNotes || undefined
    });
    if (error) { this.toast.error(error); return; }
    this.requests.update(list => list.map(r => r.id === id ? {
      ...r,
      technician_name: this.editTechName || null,
      technician_phone: this.editTechPhone || null,
      final_price: this.editFinalPrice,
      admin_notes: this.editAdminNotes || null
    } : r));
    this.filterRequests();
    this.editingId.set(null);
    this.toast.success('Details updated');
  }
}
