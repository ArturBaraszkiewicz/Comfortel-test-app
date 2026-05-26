import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';

import { ConsentsApiService } from './data-access/consents-api.service';
import { ClientCreatePage } from './client-create.page';
import { ConsentDto } from './models/consent.model';

describe('ClientCreatePage', () => {
  let fixture: ComponentFixture<ClientCreatePage>;

  const consents: ConsentDto[] = [
    {
      id: 'legal',
      code: 'LEGAL',
      title: 'Legal consent',
      scope: 'LEGAL',
      required: true,
      inUse: true,
    },
    {
      id: 'inactive',
      code: 'INACTIVE',
      title: 'Inactive consent',
      scope: 'MARKETING',
      required: false,
      inUse: false,
    },
  ];

  const consentsApi = {
    getConsents: vi.fn(() => of(consents)),
  };

  beforeEach(async () => {
    consentsApi.getConsents.mockReturnValue(of(consents));

    await TestBed.configureTestingModule({
      imports: [ClientCreatePage],
      providers: [{ provide: ConsentsApiService, useValue: consentsApi }],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientCreatePage);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render PrimeNG spinner while consents are loading', () => {
    const pendingConsents$ = new Subject<ConsentDto[]>();

    consentsApi.getConsents.mockReturnValue(pendingConsents$);
    fixture = TestBed.createComponent(ClientCreatePage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p-progress-spinner')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Ładowanie zgód');

    pendingConsents$.next(consents);
    pendingConsents$.complete();
  });

  it('should keep user on details step when details are invalid', () => {
    fixture.componentInstance.showConsentsStep();

    expect(fixture.componentInstance.currentStep()).toBe(1);
  });

  it('should block save when required consent is missing', () => {
    const component = fixture.componentInstance;

    component.form.controls.details.patchValue({
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
    });
    component.showConsentsStep();
    component.save(consents);

    expect(component.currentStep()).toBe(2);
    expect(component.payload()).toBeNull();
  });

  it('should save and expose payload when form is valid', () => {
    const component = fixture.componentInstance;
    const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    try {
      component.form.controls.details.patchValue({
        firstName: 'Jan',
        lastName: 'Kowalski',
        email: 'jan@example.com',
      });
      component.showConsentsStep();
      component.form.controls.consents.controls['legal'].setValue(true);
      component.save(consents);
      fixture.detectChanges();

      const expectedPayload = {
        clientType: 'PERSON',
        firstName: 'Jan',
        lastName: 'Kowalski',
        email: 'jan@example.com',
        selectedConsents: ['legal'],
      };

      expect(component.payload()).toEqual(expectedPayload);
      expect(consoleLogSpy).toHaveBeenCalledWith('Create client payload', expectedPayload);
      expect(fixture.nativeElement.textContent).toContain('jan@example.com');
    } finally {
      consoleLogSpy.mockRestore();
    }
  });

  it('should save COMPANY payload without person fields', () => {
    const component = fixture.componentInstance;

    component.form.controls.details.controls.clientType.setValue('COMPANY');
    component.form.controls.details.patchValue({
      companyName: 'Comfortel',
      nip: '1234567890',
      email: 'firma@example.com',
    });
    component.showConsentsStep();
    component.form.controls.consents.controls['legal'].setValue(true);
    component.save(consents);

    expect(component.payload()).toEqual({
      clientType: 'COMPANY',
      companyName: 'Comfortel',
      nip: '1234567890',
      email: 'firma@example.com',
      selectedConsents: ['legal'],
    });
  });

  it('should not render inactive consents', () => {
    const component = fixture.componentInstance;

    component.form.controls.details.patchValue({
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
    });
    component.showConsentsStep();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Legal consent');
    expect(fixture.nativeElement.textContent).not.toContain('Inactive consent');
  });
});
