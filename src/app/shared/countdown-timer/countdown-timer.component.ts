import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Inject, PLATFORM_ID } from '@angular/core';
import { AsyncPipe, CommonModule, isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Subscription, timer, catchError, of, switchMap, tap } from 'rxjs';
import { CountdownTimerService } from '../../core/countdown-timer.service';

@Component({
  selector: 'app-countdown-timer',
  standalone: true,
  imports: [AsyncPipe, CommonModule],
  templateUrl: './countdown-timer.component.html',
  styleUrls: ['./countdown-timer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CountdownTimerComponent implements OnInit, OnDestroy {
  readonly secondsLeft$ = new BehaviorSubject<number>(0);
  private subs = new Subscription();

  constructor(
    private countdownService: CountdownTimerService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeCountdown();
      this.schedulePeriodicSync();
      console.log('CountdownTimerComponent initialized (browser)');
    } else {
      console.log('CountdownTimerComponent skipped initialization (SSR)');
    }
  }

  private initializeCountdown(): void {
    const sub = this.countdownService.fetchDeadline()
      .pipe(
        tap(({ secondsLeft }) => this.secondsLeft$.next(secondsLeft)),
        catchError(err => {
          console.error('API failed, fallback to 120s', err);
          this.secondsLeft$.next(120);
          return of({ secondsLeft: 120 });
        })
      )
      .subscribe(() => this.startLocalCountdown());

    this.subs.add(sub);
  }

  private startLocalCountdown(): void {
    const sub = timer(1000, 1000).subscribe(() => {
      const current = this.secondsLeft$.value;
      if (current > 0) {
        this.secondsLeft$.next(current - 1);
      }
    });
    this.subs.add(sub);
  }

  private schedulePeriodicSync(): void {
    const sub = timer(60000, 60000)
      .pipe(switchMap(() => this.countdownService.fetchDeadline()))
      .subscribe(({ secondsLeft }) => this.secondsLeft$.next(secondsLeft));
    this.subs.add(sub);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
