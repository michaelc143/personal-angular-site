import { Injectable } from '@angular/core';
import { Firestore, doc, updateDoc, increment, docData } from '@angular/fire/firestore';
import { Observable, shareReplay } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ViewCount } from '../types/view-counter.model';

@Injectable({
  providedIn: 'root'
})
export class ViewCounterService {
  private viewCount$?: Observable<ViewCount>;

  constructor(private firestore: Firestore) {}

  getViewCount(id: string = environment.counterPath): Observable<ViewCount> {
    const docRef = doc(this.firestore, id);
    return docData(docRef).pipe(
      map(data => data as ViewCount),
      shareReplay(1)
    );
  }

  async incrementViewCount(id: string = environment.counterPath): Promise<void> {
    const docRef = doc(this.firestore, id);
    await updateDoc(docRef, { count: increment(1) });
  }
}
