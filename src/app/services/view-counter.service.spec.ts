import { TestBed } from '@angular/core/testing';
import { ViewCounterService } from './view-counter.service';
import { Firestore } from '@angular/fire/firestore';

describe('ViewCounterService', () => {
  let service: ViewCounterService;
  let firestoreSpy: jasmine.SpyObj<Firestore>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj('Firestore', ['collection']);

    TestBed.configureTestingModule({
      providers: [
        ViewCounterService,
        { provide: Firestore, useValue: spy }
      ]
    });
    service = TestBed.inject(ViewCounterService);
    firestoreSpy = TestBed.inject(Firestore) as jasmine.SpyObj<Firestore>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
