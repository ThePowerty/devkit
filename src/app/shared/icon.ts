import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'dk-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<span aria-hidden="true" [style.mask-image]="\'url(icons/\' + name() + \'.svg)\'"></span>',
  styles: [':host{display:inline-flex;width:var(--icon-size,18px);height:var(--icon-size,18px);flex:none}span{width:100%;height:100%;background:currentColor;mask-repeat:no-repeat;mask-position:center;mask-size:contain}'],
})
export class IconComponent {
  readonly name = input.required<string>();
}
