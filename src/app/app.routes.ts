import { Routes } from '@angular/router';
import { CountdownTimerComponent } from './shared/countdown-timer/countdown-timer.component';

export const routes: Routes = [
  { path: '', component: CountdownTimerComponent },
  { path: 'countdown', component: CountdownTimerComponent }
];
