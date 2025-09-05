import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface DeadlineResponse {
  secondsLeft: number;
}

@Injectable({
  providedIn: 'root'
})
export class CountdownTimerService {
  private readonly API_URL = '/api/deadline'; // consider environment.API_URL

  constructor(private http: HttpClient) { }

  fetchDeadline(): Observable<DeadlineResponse> {
    return this.http.get<DeadlineResponse>(this.API_URL).pipe(
      catchError(err => {
        console.error('Failed to fetch deadline, using fallback', err);
        return of({ secondsLeft: 120 }); // safe fallback
      })
    );
  }
}
