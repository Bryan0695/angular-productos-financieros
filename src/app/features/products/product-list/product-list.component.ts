import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Product } from '@core/models/product.model';
import { ProductService } from '@core/services/product.service';
import { ToastService } from '@core/services/toast.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';

const PAGE_SIZES = [5, 10, 20] as const;

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly pageSizes = PAGE_SIZES;

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly search = signal('');
  readonly pageSize = signal<number>(PAGE_SIZES[0]);

  readonly openMenuId = signal<string | null>(null);
  readonly menuPos = signal<{ top: number; left: number } | null>(null);
  readonly productToDelete = signal<Product | null>(null);

  readonly logoErrors = signal<Record<string, boolean>>({});

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) {
      return this.products();
    }
    return this.products().filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term)
    );
  });

  readonly visible = computed(() => this.filtered().slice(0, this.pageSize()));

  readonly resultsCount = computed(() => this.filtered().length);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.productService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.loading.set(false);
        },
        error: () => {
          this.loadError.set(true);
          this.loading.set(false);
        },
      });
  }

  onSearch(value: string): void {
    this.search.set(value);
  }

  onPageSizeChange(value: string | number): void {
    this.pageSize.set(Number(value));
  }

  goToCreate(): void {
    this.router.navigate(['/products/new']);
  }

  goToEdit(product: Product): void {
    this.closeMenu();
    this.router.navigate(['/products', product.id, 'edit']);
  }

  toggleMenu(id: string, event?: MouseEvent): void {
    if (this.openMenuId() === id) {
      this.closeMenu();
      return;
    }
    if (event) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      this.menuPos.set({ top: rect.bottom + 4, left: rect.right - 150 });
    }
    this.openMenuId.set(id);
  }

  closeMenu(): void {
    this.openMenuId.set(null);
    this.menuPos.set(null);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.openMenuId() !== null) {
      this.closeMenu();
    }
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onViewportChange(): void {
    if (this.openMenuId() !== null) {
      this.closeMenu();
    }
  }

  askDelete(product: Product): void {
    this.closeMenu();
    this.productToDelete.set(product);
  }

  cancelDelete(): void {
    this.productToDelete.set(null);
  }

  confirmDelete(): void {
    const product = this.productToDelete();
    if (!product) {
      return;
    }
    this.productService
      .delete(product.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.products.update((list) =>
            list.filter((p) => p.id !== product.id)
          );
          this.toast.success(`Producto "${product.name}" eliminado.`);
          this.productToDelete.set(null);
        },
        error: () => {
          this.productToDelete.set(null);
        },
      });
  }

  onLogoError(productId: string): void {
    this.logoErrors.update((errors) => ({ ...errors, [productId]: true }));
  }

  getInitials(name: string): string {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }

  trackById(_index: number, product: Product): string {
    return product.id;
  }
}
