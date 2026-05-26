import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientFormService } from '../../form/client-form.service';
import { ConsentDto } from '../../models/consent.model';
import { ConsentScopeSectionComponent } from './consent-scope-section.component';

describe('ConsentScopeSectionComponent', () => {
  let fixture: ComponentFixture<ConsentScopeSectionComponent>;

  const consents: ConsentDto[] = [
    {
      id: 'legal',
      code: 'LEGAL',
      title: 'Legal consent',
      description: 'Required legal description.',
      scope: 'LEGAL',
      required: true,
      inUse: true,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsentScopeSectionComponent],
    }).compileComponents();

    const service = TestBed.inject(ClientFormService);
    const form = service.createForm();
    service.buildConsentControls(form, consents);

    fixture = TestBed.createComponent(ConsentScopeSectionComponent);
    fixture.componentRef.setInput('scope', 'LEGAL');
    fixture.componentRef.setInput('consents', consents);
    fixture.componentRef.setInput('form', form.controls.consents);
    fixture.detectChanges();
  });

  it('should render scope, required marker and description', () => {
    expect(fixture.nativeElement.textContent).toContain('Formalne');
    expect(fixture.nativeElement.textContent).toContain('Legal consent');
    expect(fixture.nativeElement.textContent).toContain('wymagana');
    expect(fixture.nativeElement.textContent).toContain('Required legal description.');
  });

  it('should render validation error for touched required consent', () => {
    fixture.componentInstance.consentControl('legal').markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Ta zgoda jest wymagana.');
  });
});
