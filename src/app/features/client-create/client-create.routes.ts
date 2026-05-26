import { Routes } from '@angular/router';

export const CLIENT_CREATE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./client-create.page').then((m) => m.ClientCreatePage),
  },
];
