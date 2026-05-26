import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CardModule } from 'primeng/card';

import { CreateClientPayload } from '../../models/create-client-payload.model';

@Component({
  selector: 'app-payload-preview',
  imports: [CardModule, JsonPipe],
  templateUrl: './payload-preview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayloadPreviewComponent {
  readonly payload = input.required<CreateClientPayload>();
}
