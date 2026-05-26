import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ConsentDto } from '../models/consent.model';
import { ConsentsApiService } from './consents-api.service';

describe('ConsentsApiService', () => {
  let service: ConsentsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConsentsApiService);
  });

  it('should return delayed consent definitions matching feature requirements', async () => {
    let emitted = false;
    const consentsPromise: Promise<ConsentDto[]> = firstValueFrom(
      service.getConsents(),
    ).then((consents) => {
      emitted = true;
      return consents;
    });

    await wait(100);
    expect(emitted).toBe(false);

    const result = await consentsPromise;

    expect(result.length).toBeGreaterThanOrEqual(6);
    expect(result.some((consent) => !consent.inUse)).toBe(true);
    expect(result.filter((consent) => consent.required).length).toBeGreaterThanOrEqual(
      2,
    );
    expect(new Set(result.map((consent) => consent.scope))).toEqual(
      new Set(['MARKETING', 'LEGAL', 'TECH']),
    );
  });
});

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}
