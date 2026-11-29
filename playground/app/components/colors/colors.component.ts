import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

import { FsColorScheme, FsColorSchemeType } from '@firestitch/package';


interface ColorToken {
  name: string;
  note: string;
  isNew?: boolean;
}

interface ColorGroup {
  name: string;
  tokens: ColorToken[];
}


/**
 * The colour contract's names, painted live, so switching the scheme shows each
 * one's light and dark value; and a few controls on them, to see that an app's
 * dark Material theme leaves the buttons' pill and the headings' ink alone
 */
@Component({
  selector: 'app-colors',
  templateUrl: './colors.component.html',
  styleUrls: ['./colors.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [FormsModule, MatButton, MatButtonToggleModule],
})
export class ColorsComponent {

  public readonly groups: ColorGroup[] = [
    {
      name: 'Ink',
      tokens: [
        { name: '--fs-color-text', note: 'Text that matters' },
        { name: '--fs-color-text-muted', note: 'Labels, secondary copy' },
        { name: '--fs-color-text-faint', note: 'Present but quiet' },
        { name: '--fs-heading-color', note: 'h1–h3: the old grey in light, the text in dark', isNew: true },
      ],
    },
    {
      name: 'Surfaces',
      tokens: [
        { name: '--fs-surface-background', note: 'A page, card, dialog, menu' },
        { name: '--fs-ground', note: 'What cards stand on', isNew: true },
        { name: '--fs-surface-sunken', note: 'A band set back inside a card', isNew: true },
      ],
    },
    {
      name: 'Lines',
      tokens: [
        { name: '--fs-hairline', note: 'A fold in the surface' },
        { name: '--fs-hairline-strong', note: 'A firmer rule' },
        { name: '--fs-control-line', note: 'A control’s edge on the ground', isNew: true },
      ],
    },
    {
      name: 'Brand',
      tokens: [
        { name: '--fs-color-primary', note: 'The main action, checked controls' },
        { name: '--fs-color-on-primary', note: 'Ink on the primary' },
        { name: '--fs-color-primary-tint', note: 'The primary as a wash', isNew: true },
        { name: '--fs-color-secondary', note: 'Set, selected, points somewhere; unset = primary', isNew: true },
        { name: '--fs-color-on-secondary', note: 'Ink on the secondary', isNew: true },
        { name: '--fs-color-secondary-tint', note: 'The secondary as a wash', isNew: true },
      ],
    },
    {
      name: 'Status',
      tokens: [
        { name: '--fs-color-success', note: '$success-color', isNew: true },
        { name: '--fs-color-warning', note: '$warn-color', isNew: true },
        { name: '--fs-color-danger', note: '$danger-color', isNew: true },
        { name: '--fs-color-info', note: '$info-color', isNew: true },
        { name: '--fs-color-neutral', note: 'No status; flips like an ink', isNew: true },
      ],
    },
  ];

  private _colorScheme = inject(FsColorScheme);

  private _document = inject(DOCUMENT);

  public readonly colorScheme = this._colorScheme.colorScheme;

  public readonly resolvedColorScheme = this._colorScheme.resolved;

  constructor() {
    // FsColorScheme sets `color-scheme`; the tokens switch on the theme-dark
    // class, which an app sets itself today, so the playground does both
    effect(() => {
      this._document.documentElement.classList.toggle('theme-dark', this._colorScheme.resolved() === 'dark');
    });
  }

  public setColorScheme(colorScheme: FsColorSchemeType): void {
    this._colorScheme.set(colorScheme);
  }

}
