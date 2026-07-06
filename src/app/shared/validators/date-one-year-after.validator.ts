import {
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, '0');
  const d = `${now.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function oneYearAfterIso(dateIso: string): string {
  const [y, m, d] = dateIso.split('-');
  return `${Number(y) + 1}-${m}-${d}`;
}

export const releaseDateNotPastValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const value = (control.value ?? '').toString();
  if (!value) {
    return null;
  }
  return value < todayIso() ? { dateInPast: true } : null;
};

export function oneYearAfterValidator(
  releaseKey = 'date_release',
  revisionKey = 'date_revision'
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const release = group.get(releaseKey)?.value as string | null;
    const revision = group.get(revisionKey)?.value as string | null;

    if (!release || !revision) {
      return null;
    }

    return revision === oneYearAfterIso(release)
      ? null
      : { oneYearAfter: true };
  };
}
