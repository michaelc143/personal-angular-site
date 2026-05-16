import { Injectable } from '@angular/core';
import { Firestore, doc, updateDoc, increment, docData } from '@angular/fire/firestore';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ViewCounterService {
  private viewCount$?: Observable<any>;

  constructor(private firestore: Firestore) {}

  getViewCount(): Observable<any> {
    if (!this.viewCount$) {
      const docRef = doc(this.firestore, environment.counterPath);
      this.viewCount$ = docData(docRef).pipe(shareReplay(1));
    }
    return this.viewCount$;
  }

  async incrementViewCount(): Promise<void> {
    const docRef = doc(this.firestore, environment.counterPath);
    await updateDoc(docRef, { count: increment(1) });
  }
}
