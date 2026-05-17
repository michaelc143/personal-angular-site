import { TestBed } from '@angular/core/testing';
import { LocalStorageService } from './local-storage.service';

describe('LocalStorageService', () => {
  let service: LocalStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocalStorageService);
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get item', () => {
    service.setItem('testKey', 'testValue');
    expect(service.getItem('testKey')).toBe('testValue');
  });

  it('should remove item', () => {
    service.setItem('testKey', 'testValue');
    service.removeItem('testKey');
    expect(service.getItem('testKey')).toBeNull();
  });

  it('should clear storage', () => {
    service.setItem('k1', 'v1');
    service.clear();
    expect(service.getItem('k1')).toBeNull();
  });
});
