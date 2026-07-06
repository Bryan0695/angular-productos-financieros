import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '@core/models/product.model';
import { ProductService } from '@core/services/product.service';
import { ToastService } from '@core/services/toast.service';
import { idExistsValidator } from '@shared/validators/id-exists.validator';
import {
  oneYearAfterValidator,
  releaseDateNotPastValidator,
} from '@shared/validators/date-one-year-after.validator';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss'],
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly isEdit = signal(false);
  readonly submitting = signal(false);
  private editingId: string | null = null;

  readonly form = this.fb.group(
    {
      id: this.fb.control('', {
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(10),
        ],
      }),
      name: this.fb.control('', {
        validators: [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(100),
        ],
      }),
      description: this.fb.control('', {
        validators: [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(200),
        ],
      }),
      logo: this.fb.control('', { validators: [Validators.required] }),
      date_release: this.fb.control('', {
        validators: [Validators.required, releaseDateNotPastValidator],
      }),
      date_revision: this.fb.control('', {
        validators: [Validators.required],
      }),
    },
    { validators: [oneYearAfterValidator('date_release', 'date_revision')] }
  );

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.enterEditMode(id);
    } else {
      this.enterCreateMode();
    }
  }

  private enterCreateMode(): void {
    this.isEdit.set(false);
    this.form.controls.id.addAsyncValidators(
      idExistsValidator(this.productService)
    );
    this.form.controls.id.updateValueAndValidity();
  }

  private enterEditMode(id: string): void {
    this.isEdit.set(true);
    this.editingId = id;
    this.form.controls.id.disable();

    this.productService
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (product) => this.form.patchValue(product),
        error: () => this.router.navigate(['/products']),
      });
  }

  reset(): void {
    this.form.reset();
    if (this.isEdit()) {
      this.form.controls.id.disable();
    }
  }

  submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);

    const raw = this.form.getRawValue();
    const payload: Product = {
      id: (this.isEdit() ? this.editingId : raw.id) ?? '',
      name: raw.name!,
      description: raw.description!,
      logo: raw.logo!.trim(),
      date_release: raw.date_release!,
      date_revision: raw.date_revision!,
    };

    const request$ = this.isEdit()
      ? this.productService.update(payload.id, {
          name: payload.name,
          description: payload.description,
          logo: payload.logo,
          date_release: payload.date_release,
          date_revision: payload.date_revision,
        })
      : this.productService.create(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success(
          this.isEdit() ? 'Producto actualizado.' : 'Producto creado.'
        );
        this.router.navigate(['/products']);
      },
      error: (err: HttpErrorResponse & { friendlyMessage?: string }) => {
        this.submitting.set(false);
        if (!this.isEdit() && err?.status === 400) {
          this.form.controls.id.setErrors({ idExists: true });
        }
      },
    });
  }

  hasError(controlName: keyof typeof this.form.controls, error: string): boolean {
    const control = this.form.controls[controlName];
    return control.touched && control.hasError(error);
  }

  get idPending(): boolean {
    return this.form.controls.id.pending;
  }
}
