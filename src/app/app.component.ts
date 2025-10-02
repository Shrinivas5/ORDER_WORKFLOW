import { Component, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDropList, DragDropModule } from '@angular/cdk/drag-drop';
import { HttpClient, HttpClientModule } from '@angular/common/http';

type OrderStatus = 'Open' | 'WIP' | 'Ready' | 'Payment Due';

export interface OrderItem {
  id: number;
  title: string;
  customer: string;
  vehicle: string;
  invoice: string;
  createdBy: string;
  completionDate: string;
  total: number;
  amountDue: number;
  status: OrderStatus;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DragDropModule, CdkDropList, CdkDrag, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Order Workflow';

  query = signal('');

  // Orders loaded from assets
  orders = signal<OrderItem[]>([]);

  statuses: OrderStatus[] = ['Open', 'WIP', 'Ready', 'Payment Due'];

  // UI helper to show valid targets while dragging
  dragFrom = signal<OrderStatus | null>(null);
  nextTarget = computed(() => {
    const from = this.dragFrom();
    if (!from) return null;
    const i = this.statuses.indexOf(from);
    return this.statuses[i + 1] ?? null;
  });

  filtered = computed(() => {
    const q = this.query().toLowerCase().trim();
    if (!q) return this.orders();
    return this.orders().filter(o =>
      [o.title, o.customer, o.vehicle, o.invoice, o.createdBy, o.status].some(v => String(v).toLowerCase().includes(q))
    );
  });

  columnItems = computed(() => {
    const list: Record<OrderStatus, OrderItem[]> = {
      'Open': [], 'WIP': [], 'Ready': [], 'Payment Due': []
    };
    for (const item of this.filtered()) list[item.status].push(item);
    return list;
  });

  totalDue = computed(() => this.filtered().reduce((sum, o) => sum + (o.amountDue || 0), 0));

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<OrderItem[]>('assets/orders.json').subscribe(data => {
      this.orders.set(data);
    });
  }

  onDragStarted(from: OrderStatus) {
    this.dragFrom.set(from);
  }

  onDragEnded() {
    this.dragFrom.set(null);
  }

  // Only allow moving one step to the right (Open -> WIP -> Ready -> Payment Due)
  canDrop(from: OrderStatus, to: OrderStatus): boolean {
    const order = this.statuses;
    const fromIndex = order.indexOf(from);
    const toIndex = order.indexOf(to);
    return toIndex === fromIndex + 1; // enforce adjacent step only
  }

  drop(event: any, to: OrderStatus) {
    const prev: OrderItem = event.item.data as OrderItem;
    const from: OrderStatus = prev.status;
    if (!this.canDrop(from, to)) return;

    // Update status in source array
    const items = this.orders().slice();
    const idx = items.findIndex(i => i.id === prev.id);
    if (idx >= 0) {
      items[idx] = { ...items[idx], status: to };
      this.orders.set(items);
    }
  }

  // Used by cdkDropListEnterPredicate in the template
  allowEnter(to: OrderStatus) {
    return (drag: any, _list: any) => {
      const data = drag?.data as OrderItem | undefined;
      if (!data) return false;
      return this.canDrop(data.status, to);
    };
  }
}


