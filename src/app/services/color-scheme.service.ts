import { DOCUMENT } from '@angular/common';
import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';


export type FsColorSchemeType = 'light' | 'dark' | 'system';
export type FsResolvedColorScheme = 'light' | 'dark';

/**
 * The `color-scheme` value written for what is on screen. Always one appearance,
 * never `light dark`: "system" is resolved here first, so the browser's own
 * controls and scrollbars agree with the class the tokens read.
 */
const COLOR_SCHEME_VALUES: Record<FsResolvedColorScheme, string> = {
  light: 'light',
  dark: 'dark',
};

/**
 * The marker on <html> that @firestitch/style's dark tokens (_tokens.scss) and
 * an app's dark Material theme read.
 */
const DARK_CLASS = 'theme-dark';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * The one switch behind every light/dark decision in every @firestitch package.
 *
 * ONE CLASS ON <html>. The --fs-* tokens are declared twice, light on :root and
 * dark under `.theme-dark` (_tokens.scss; light-dark() was dropped because a
 * build can flatten it to its light half). Marking <html> once re-paints every
 * package at once -- chips, fields, dividers, menus, Material's surfaces --
 * with no component to notify and no stylesheet to reload. Anything that reads
 * the --fs-* tokens follows automatically, including components compiled into
 * other packages. `color-scheme` is set beside it for the browser's own parts.
 *
 * DECLARED, NOT DETECTED. `prefers-color-scheme` reports the DEVICE, and an app
 * whose user chose Light on a dark phone would otherwise fight its own setting.
 * So the media query is read for exactly one purpose -- reporting what "system"
 * currently resolves to, via `resolvedColorScheme` -- and never to decide the
 * setting itself. Choosing is the caller's job; this only applies the choice.
 *
 * NOTHING IS PERSISTED. The setting lives for the lifetime of the service, so a
 * reload starts from the default. An app that wants the choice remembered stores
 * it wherever it keeps its other preferences and calls `set()` on startup --
 * which keeps this free of any opinion about storage, and keeps a package from
 * writing to a key the application did not choose.
 */
@Injectable({ providedIn: 'root' })
export class FsColorScheme implements OnDestroy {

  private _document = inject(DOCUMENT);

  private _colorScheme = signal<FsColorSchemeType>('system');
  private _systemDark = signal<boolean>(false);

  private _mediaQuery: MediaQueryList;
  private _mediaQueryListener: (event: MediaQueryListEvent) => void;
  private _applied = false;

  constructor() {
    this._watchSystem();
  }

  /**
   * What was asked for -- 'light', 'dark' or 'system'. For what "system" is
   * currently showing, read `resolved()`.
   */
  public get colorScheme() {
    return this._colorScheme.asReadonly();
  }

  /**
   * The appearance actually on screen, with 'system' resolved to what the
   * operating system asks for. Tracks the OS live while set to 'system', so a
   * caller rendering an icon or a label for the current appearance stays right
   * without polling.
   *
   * A computed rather than a method so it can be handed to a template or an
   * effect on its own -- `resolved` passed as a bare reference keeps working,
   * where an unbound method would lose `this`.
   */
  public resolved = computed<FsResolvedColorScheme>(() => {
    const colorScheme = this._colorScheme();

    if (colorScheme === 'system') {
      return this._systemDark() ? 'dark' : 'light';
    }

    return colorScheme;
  });

  public set(colorScheme: FsColorSchemeType): void {
    this._colorScheme.set(colorScheme);
    this._apply();
  }

  public light(): void {
    this.set('light');
  }

  public dark(): void {
    this.set('dark');
  }

  public system(): void {
    this.set('system');
  }

  /**
   * Flips between light and dark. From 'system' it moves to whichever appearance
   * is NOT showing, so the control always does what it says rather than landing
   * on the appearance already on screen.
   */
  public toggle(): void {
    this.set(this.resolved() === 'dark' ? 'light' : 'dark');
  }

  public ngOnDestroy(): void {
    this._unwatchSystem();
  }

  /**
   * Marks <html> with what is on screen: the `theme-dark` class, which the
   * --fs-* tokens (_tokens.scss) and an app's dark Material theme read, and the
   * `color-scheme` property. Without the class the tokens stay light whatever
   * this service was told, so a page asked for dark drew Material's dark
   * controls on light surfaces.
   *
   * The RESOLVED appearance, not the setting: under 'system' the class follows
   * the device, so it is re-applied whenever the device switches.
   *
   * On <html> rather than <body>: the tokens and Material's theme are declared
   * there, and `color-scheme` also tells the browser what to paint the canvas,
   * the scrollbars and the form controls it renders itself, which follow the
   * root element.
   *
   * Nothing is marked until an app calls `set()`, so an app that never uses
   * this service keeps whatever marker it sets itself.
   */
  private _apply(): void {
    const element = this._document?.documentElement;

    if (!element) {
      return;
    }

    this._applied = true;
    const resolved = this.resolved();
    element.classList.toggle(DARK_CLASS, resolved === 'dark');
    element.style.setProperty('color-scheme', COLOR_SCHEME_VALUES[resolved]);
  }

  /**
   * Kept current at all times, not only while set to 'system', so that switching
   * to 'system' reports the right appearance immediately instead of waiting for
   * the OS to next change.
   *
   * Guarded because matchMedia is absent when rendering on the server, where
   * there is no device to ask.
   */
  private _watchSystem(): void {
    const view = this._document?.defaultView;

    if (!view?.matchMedia) {
      return;
    }

    this._mediaQuery = view.matchMedia(DARK_QUERY);
    this._systemDark.set(this._mediaQuery.matches);

    this._mediaQueryListener = (event: MediaQueryListEvent) => {
      this._systemDark.set(event.matches);

      // Under 'system' the page follows the device as it switches
      if (this._applied) {
        this._apply();
      }
    };

    this._mediaQuery.addEventListener('change', this._mediaQueryListener);
  }

  private _unwatchSystem(): void {
    if (this._mediaQuery && this._mediaQueryListener) {
      this._mediaQuery.removeEventListener('change', this._mediaQueryListener);
      this._mediaQuery = null;
      this._mediaQueryListener = null;
    }
  }

}
