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

  getViewCount(id: string = environment.counterPath): Observable<any> {
    const docRef = doc(this.firestore, id);
    return docData(docRef).pipe(shareReplay(1));
  }

  async incrementViewCount(id: string = environment.counterPath): Promise<void> {
    const docRef = doc(this.firestore, id);
    await updateDoc(docRef, { count: increment(1) });
  }
}
