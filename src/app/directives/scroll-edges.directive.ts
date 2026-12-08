import { DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Observable, animationFrameScheduler, fromEvent, merge } from 'rxjs';
import { auditTime, tap } from 'rxjs/operators';


/**
 * Shades each edge of a scrolling box that has more content past it: the top edge casts a
 * shadow down onto the rows once some have scrolled up out of sight, the bottom edge casts one
 * up while more wait below, and an edge with nothing past it casts none. The look is the
 * `.fs-scroll-edges` rules in styles/_scroll-edges.scss, which core() includes.
 *
 * @firestitch/dialog puts it on every dialog's content and @firestitch/sidenav on every menu's
 * content, so neither needs it written. `fsScrollEdges` puts it on any other scrolling box.
 */
@Directive({
  selector: '[fsScrollEdges]',
  standalone: true,
})
export class FsScrollEdgesDirective {

  private _element: HTMLElement = inject(ElementRef).nativeElement;
  private _destroyRef = inject(DestroyRef);
  private _ngZone = inject(NgZone);

  constructor() {
    // Outside Angular, and the edges are set on the element directly: scrolling fires an event
    // every frame, and none of them has anything for change detection to do
    this._ngZone.runOutsideAngular(() => this._init());
  }

  private _init(): void {
    merge(
      fromEvent(this._element, 'scroll', { passive: true }),
      this._changes$(),
    )
      .pipe(
        // One measurement a frame, however many events land in it
        auditTime(0, animationFrameScheduler),
        tap(() => this._measure()),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe();
  }

  /**
   * The box resizing (the window) and its rows changing (a page loaded, a filter applied) move
   * the edges without a scroll. Observing a size reports it once at the start, which takes the
   * first measurement.
   */
  private _changes$(): Observable<void> {
    return new Observable<void>((subscriber) => {
      const resizeObserver = new ResizeObserver(() => subscriber.next());
      const mutationObserver = new MutationObserver(() => subscriber.next());

      resizeObserver.observe(this._element);
      mutationObserver.observe(this._element, { childList: true, subtree: true, characterData: true });

      return () => {
        resizeObserver.disconnect();
        mutationObserver.disconnect();
      };
    });
  }

  private _measure(): void {
    const element = this._element;
    const style = getComputedStyle(element);

    // The shadows are drawn by two zero-height boxes laid out first and last in the content. A
    // flex or grid box would lay them out as items, taking a gap or a cell, so it gets none.
    const block = style.display === 'block' || style.display === 'flow-root';

    // The padding scrolls away before any content does, so an edge turns on only once content
    // has gone past it. A pixel of slack: a zoomed or high-density screen leaves scrollTop
    // fractional, so a box scrolled all the way can still sit a fraction short of its end.
    const hiddenAbove = element.scrollTop - parseFloat(style.paddingTop);
    const hiddenBelow = element.scrollHeight - element.clientHeight - element.scrollTop
      - parseFloat(style.paddingBottom);

    element.classList.toggle('fs-scroll-edges', block);
    element.classList.toggle('fs-scroll-edges-above', block && hiddenAbove > 1);
    element.classList.toggle('fs-scroll-edges-below', block && hiddenBelow > 1);

    // The shadows sit on the box's own edges rather than inside its padding
    this._setProperty('--fs-scroll-edges-top', style.paddingTop);
    this._setProperty('--fs-scroll-edges-bottom', style.paddingBottom);
    this._setProperty('--fs-scroll-edges-start', style.paddingLeft);
    this._setProperty('--fs-scroll-edges-end', style.paddingRight);
  }

  // Only a change is written, so scrolling never restyles the box
  private _setProperty(name: string, value: string): void {
    if (this._element.style.getPropertyValue(name) !== value) {
      this._element.style.setProperty(name, value);
    }
  }

}
