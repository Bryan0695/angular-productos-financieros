import { FormControl, FormGroup } from '@angular/forms';
import {
  oneYearAfterIso,
  oneYearAfterValidator,
  releaseDateNotPastValidator,
  todayIso,
} from './date-one-year-after.validator';

describe('date validators', () => {
  describe('oneYearAfterIso', () => {
    it('suma exactamente un año', () => {
      expect(oneYearAfterIso('2026-05-10')).toBe('2027-05-10');
    });
  });

  describe('releaseDateNotPastValidator', () => {
    it('no marca error si el campo está vacío', () => {
      expect(releaseDateNotPastValidator(new FormControl(''))).toBeNull();
    });

    it('marca dateInPast para una fecha anterior a hoy', () => {
      expect(
        releaseDateNotPastValidator(new FormControl('2000-01-01'))
      ).toEqual({ dateInPast: true });
    });

    it('acepta la fecha de hoy', () => {
      expect(releaseDateNotPastValidator(new FormControl(todayIso()))).toBeNull();
    });
  });

  describe('oneYearAfterValidator', () => {
    const build = (release: string, revision: string) =>
      new FormGroup({
        date_release: new FormControl(release),
        date_revision: new FormControl(revision),
      });

    it('es válido cuando revisión = liberación + 1 año', () => {
      const group = build('2026-03-15', '2027-03-15');
      expect(oneYearAfterValidator()(group)).toBeNull();
    });

    it('marca oneYearAfter cuando la diferencia no es exacta', () => {
      const group = build('2026-03-15', '2027-03-16');
      expect(oneYearAfterValidator()(group)).toEqual({ oneYearAfter: true });
    });

    it('no valida si falta alguna fecha', () => {
      const group = build('2026-03-15', '');
      expect(oneYearAfterValidator()(group)).toBeNull();
    });
  });
});
