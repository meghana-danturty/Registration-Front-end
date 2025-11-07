import { Routes } from '@angular/router';
import { Splash } from './splash/splash';
import { Registration } from './registration/registration';

export const routes: Routes = [
  { path: '', component: Splash },
  { path: 'registration', component: Registration },
  { path: '**', redirectTo: '' }
];
