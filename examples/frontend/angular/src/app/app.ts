import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { describeStatus } from '@examples/shared/api';
import { MOCK } from '@examples/shared/imzo';
import { injectImzo, injectKeys, keyRefId } from '@imzokit/angular';
import { LoginSection } from './login-section';
import { SignSection } from './sign-section';

@Component({
  selector: 'app-root',
  imports: [LoginSection, SignSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>ImzoKit · Angular</h1>
    <p class="status">
      {{ status() }}
      @if (mock) {
        <span class="badge">demo</span>
      }
    </p>
    <app-login-section [keys]="keys.keys()" [selected]="key()" [desktop]="desktop()" (choose)="chosen.set($event)" />
    <app-sign-section [selected]="key()" />
  `,
})
export class App {
  protected readonly mock = MOCK;
  private readonly imzo = injectImzo(); // state as a signal
  protected readonly keys = injectKeys(); // keys as signals, loaded when E-IMZO is ready
  protected readonly chosen = signal<string | undefined>(undefined);
  protected readonly status = computed(() => describeStatus(this.imzo.state()));
  protected readonly desktop = computed(() => this.imzo.state().channel === 'desktop');
  protected readonly key = computed(
    () => this.keys.keys().find((k) => keyRefId(k) === this.chosen()) ?? this.keys.keys()[0],
  );
}
