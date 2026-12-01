// main.ts: bootstrapApplication(App, { providers: [provideImzo({ mobile: '/frontend/mobile' })] })
import { Component } from '@angular/core';
import { injectKeys, injectLogin, keyRefId, keyRefLabel } from '@imzokit/angular';

@Component({
  selector: 'app-login',
  template: `
    @if (login.result(); as reply) {
      <p>Salom, {{ reply.user.name }}</p>
    } @else {
      @for (key of keys.keys(); track keyRefId(key)) {
        <button (click)="login.run(key)">{{ keyRefLabel(key) }}</button>
      }
      <button (click)="login.run('mobile')">E-IMZO ilovasi (ID-karta)</button>
    }
  `,
})
export class Login {
  protected readonly keys = injectKeys(); // signals
  protected readonly login = injectLogin<{ user: { name: string } }>();
  protected readonly keyRefId = keyRefId;
  protected readonly keyRefLabel = keyRefLabel;
}
