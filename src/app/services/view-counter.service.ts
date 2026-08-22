import { EnvironmentInjector, Injectable, inject, createEnvironmentInjector } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ViewCount } from '../types/view-counter.model';

/** Shape of the lazily loaded @angular/fire/firestore module surface this service uses. */
interface FirestoreModuleApi {
  firestore: import('@angular/fire/firestore').Firestore;
  doc: typeof import('@angular/fire/firestore').doc;
  updateDoc: typeof import('@angular/fire/firestore').updateDoc;
  increment: typeof import('@angular/fire/firestore').increment;
  docData: typeof import('@angular/fire/firestore').docData;
}

/**
 * View counter backed by Cloud Firestore.
 *
 * The Firebase SDK is loaded lazily via dynamic imports on first use so it
 * stays out of the initial bundle; the loaded module API is cached so the
 * Firebase app and Firestore instances are only initialized once.
 */
@Injectable({
  providedIn: 'root'
})
export class ViewCounterService {
  private static firestoreApiPromise?: Promise<FirestoreModuleApi>;

  private readonly injector = inject(EnvironmentInjector);

  /**
   * Dynamically imports the firebase app + firestore chunks and initializes
   * them through a small environment injector (the same wiring previously
   * done eagerly in `main.ts`). Idempotent after the first call.
   */
  private loadFirestore(): Promise<FirestoreModuleApi> {
    if (!ViewCounterService.firestoreApiPromise) {
      ViewCounterService.firestoreApiPromise = Promise.all([
        import('@angular/fire/app'),
        import('@angular/fire/firestore')
      ]).then(([{ initializeApp, provideFirebaseApp }, fs]) => {
        const appInjector = createEnvironmentInjector(
          [provideFirebaseApp(() => initializeApp(environment.firebaseConfig))],
          this.injector
        );
        const firestoreInjector = createEnvironmentInjector(
          [fs.provideFirestore(() => fs.getFirestore())],
          appInjector
        );
        return {
          firestore: firestoreInjector.get(fs.Firestore),
          doc: fs.doc,
          updateDoc: fs.updateDoc,
          increment: fs.increment,
          docData: fs.docData
        };
      });
    }
    return ViewCounterService.firestoreApiPromise;
  }

  getViewCount(id: string = environment.counterPath): Observable<ViewCount> {
    return new Observable<ViewCount>(observer => {
      let cancelled = false;
      let unsubscribe: () => void = () => {};
      this.loadFirestore().then(({ firestore, doc, docData }) => {
        if (cancelled) {
          return;
        }
        const sub = docData(doc(firestore, id)).pipe(
          map(data => data as ViewCount)
        ).subscribe(observer);
        unsubscribe = () => sub.unsubscribe();
      }, err => observer.error(err));
      return () => {
        cancelled = true;
        unsubscribe();
      };
    }).pipe(shareReplay(1));
  }

  async incrementViewCount(id: string = environment.counterPath): Promise<void> {
    const { firestore, doc, updateDoc, increment } = await this.loadFirestore();
    await updateDoc(doc(firestore, id), { count: increment(1) });
  }
}
