import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/client-create/client-create.routes').then(
        (m) => m.CLIENT_CREATE_ROUTES,
      ),
  },
  { path: '**', redirectTo: '' },
];
