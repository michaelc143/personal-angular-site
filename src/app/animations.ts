import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

export const routeAnimation = trigger('routeAnimations', [
  transition('* <=> *', [
    query(':enter', [
      style({ opacity: 0, transform: 'translateY(10px)' }),
      animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
    ], { optional: true })
  ])
]);

export const staggerAnimation = trigger('listAnimation', [
  transition('* => *', [
    query(':enter', style({ opacity: 0, transform: 'translateY(10px)' }), { optional: true }),
    query(':enter', stagger('50ms', [
      animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
    ]), { optional: true })
  ])
]);
