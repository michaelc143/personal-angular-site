import { TestBed } from '@angular/core/testing';
import { ViewCounterService } from './view-counter.service';

/** Test seam for the private static lazy-loading cache. */
interface LazyCache {
  firestoreApiPromise?: Promise<unknown>;
}

const lazyCache = (): LazyCache => ViewCounterService as unknown as LazyCache;

describe('ViewCounterService', () => {
  let service: ViewCounterService;

  beforeEach(() => {
    delete lazyCache().firestoreApiPromise;
    TestBed.configureTestingModule({
      providers: [ViewCounterService]
    });
    service = TestBed.inject(ViewCounterService);
  });

  afterEach(() => {
    delete lazyCache().firestoreApiPromise;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not load Firestore until first use', () => {
    expect(lazyCache().firestoreApiPromise).toBeUndefined();
  });

  it('should lazily resolve the Firestore API and increment the view count', async () => {
    const updateDoc = jasmine.createSpy('updateDoc').and.resolveTo(undefined);
    const increment = jasmine.createSpy('increment').and.returnValue('INC' as never);
    const doc = jasmine.createSpy('doc');
    lazyCache().firestoreApiPromise = Promise.resolve({
      firestore: {} as object,
      doc,
      updateDoc,
      increment,
      docData: jasmine.createSpy('docData')
    });

    await service.incrementViewCount();

    expect(doc).toHaveBeenCalled();
    expect(increment).toHaveBeenCalledWith(1);
    expect(updateDoc).toHaveBeenCalled();
  });
});
