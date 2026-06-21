import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ServiceRequestService } from '../../../core/services/service-request.service';
import { ServiceRequest } from '../../../core/models';

@Component({
  selector: 'app-service-requests',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div>
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h5 class="fw-bold mb-0">Service Requests</h5>
        <a routerLink="/service" class="btn btn-success btn-sm">
          <i class="bi bi-plus me-1"></i>Book New
        </a>
      </div>

      @if (loading()) {
        <div class="text-center py-4"><div class="spinner-border text-success"></div></div>
      } @else if (requests().length === 0) {
        <div class="text-center py-5">
          <i class="bi bi-tools fs-1 text-muted"></i>
          <h5 class="mt-3 text-muted">No service requests yet</h5>
          <a routerLink="/service" class="btn btn-success mt-2">Book a Repair</a>
        </div>
      } @else {
        @for (req of requests(); track req.id) {
          <div class="card border-0 shadow-sm mb-3">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <div class="fw-bold">{{ req.request_number }}</div>
                  <div class="text-muted small">{{ req.brand }} {{ req.model }}</div>
                </div>
                <span class="badge text-capitalize" [class]="'badge-' + req.status" style="font-size:11px;">
                  {{ req.status.replace('_', ' ') }}
                </span>
              </div>

              <div class="d-flex flex-wrap gap-3 small text-muted mb-3">
                <span><i class="bi bi-tools me-1"></i>{{ req.service_type?.name ?? 'N/A' }}</span>
                @if (req.scheduled_date) {
                  <span><i class="bi bi-calendar me-1"></i>{{ req.scheduled_date }}</span>
                }
                @if (req.estimated_price) {
                  <span><i class="bi bi-currency-rupee me-1"></i>Est. ₹{{ req.estimated_price }}</span>
                }
                <span><i class="bi bi-clock me-1"></i>{{ req.created_at | date:'dd MMM yyyy' }}</span>
              </div>

              <!-- Timeline -->
              <div class="d-flex gap-1 align-items-center flex-wrap">
                @for (step of statusSteps; track step.status; let last = $last) {
                  <div class="d-flex align-items-center gap-1">
                    <span class="rounded-pill px-2 py-1"
                      style="font-size:10px;font-weight:600;"
                      [class.bg-success]="isStepDone(req.status, step.status)"
                      [class.bg-primary]="req.status === step.status"
                      [class.text-white]="isStepDone(req.status, step.status) || req.status === step.status"
                      [class.bg-light]="!isStepDone(req.status, step.status) && req.status !== step.status"
                      [class.text-muted]="!isStepDone(req.status, step.status) && req.status !== step.status">
                      {{ step.label }}
                    </span>
                    @if (!last) {
                      <i class="bi bi-chevron-right text-muted" style="font-size:10px;"></i>
                    }
                  </div>
                }
              </div>

              @if (req.technician_name) {
                <div class="mt-2 small text-muted">
                  <i class="bi bi-person-check me-1"></i>Technician: {{ req.technician_name }}
                  @if (req.technician_phone) { · {{ req.technician_phone }} }
                </div>
              }
            </div>
          </div>
        }
      }
    </div>
  `
})
export class ServiceRequestsComponent implements OnInit {
  private svcSvc = inject(ServiceRequestService);

  requests = signal<ServiceRequest[]>([]);
  loading = signal(true);

  statusSteps = [
    { status: 'booked', label: 'Booked' },
    { status: 'technician_assigned', label: 'Assigned' },
    { status: 'in_progress', label: 'In Progress' },
    { status: 'at_service_center', label: 'Service Center' },
    { status: 'completed', label: 'Completed' },
    { status: 'delivered', label: 'Delivered' }
  ];

  async ngOnInit(): Promise<void> {
    this.requests.set(await this.svcSvc.getMyRequests());
    this.loading.set(false);
  }

  isStepDone(currentStatus: string, stepStatus: string): boolean {
    const order = this.statusSteps.map(s => s.status);
    return order.indexOf(currentStatus) > order.indexOf(stepStatus);
  }
}
