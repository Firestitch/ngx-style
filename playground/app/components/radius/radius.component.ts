import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal, TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSlideToggle } from '@angular/material/slide-toggle';


interface RadiusRole {
  name: string;
  value: string;
}

const RoleNames = ['--fs-radius', '--fs-radius-control', '--fs-radius-card', '--fs-radius-dialog', '--fs-radius-pill'];

// The stylesheet that is nothing but `@include fs-style.radius(10px)`, built on
// its own (angular.json) so the example can add and remove the real mixin
const DemoStylesheetId = 'radius-demo';


/**
 * The radius mixin on and off over the same Material controls: off is what an
 * app gets today, on is `fs-style.radius(10px)` called after core()
 */
@Component({
  selector: 'app-radius',
  templateUrl: './radius.component.html',
  styleUrls: ['./radius.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    FormsModule,
    MatButton,
    MatButtonToggleModule,
    MatCardModule,
    MatDialogModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInput,
    MatSlideToggle,
  ],
})
export class RadiusComponent {

  public isOn = signal(false);

  public roles = signal<RadiusRole[]>(this._readRoles());

  private _document = inject(DOCUMENT);

  private _dialog = inject(MatDialog);

  public toggle(isOn: boolean): void {
    this._document.getElementById(DemoStylesheetId)?.remove();
    if (!isOn) {
      this.isOn.set(false);
      this.roles.set(this._readRoles());

      return;
    }

    const link = this._document.createElement('link');
    link.id = DemoStylesheetId;
    link.rel = 'stylesheet';
    link.href = 'radius-demo.css';
    // The roles can only be read once the sheet has applied
    link.onload = () => {
      this.isOn.set(true);
      this.roles.set(this._readRoles());
    };
    this._document.head.appendChild(link);
  }

  public openDialog(template: TemplateRef<unknown>): void {
    this._dialog.open(template, { width: '360px' });
  }

  private _readRoles(): RadiusRole[] {
    const style = getComputedStyle(document.documentElement);

    return RoleNames.map((name) => ({ name, value: style.getPropertyValue(name).trim() || 'not set' }));
  }

}
