import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { type VerifyReply, verifyDocument } from '@examples/shared/api';
import { injectSign, type KeyRef } from '@imzokit/angular';

@Component({
  selector: 'app-sign-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h2>2. Hujjat imzolash</h2>
      <textarea [value]="text()" (input)="text.set($any($event.target).value)"></textarea>
      <button type="button" [disabled]="sign.pending() || !selected()" (click)="signAndVerify()">
        Imzolash va tekshirish
      </button>
      @for (s of verified()?.signers ?? []; track s.serialNumber) {
        <p class="ok">✓ {{ s.name }} imzoladi ({{ s.signingTime }}), sertifikat {{ s.serialNumber }}</p>
      }
      @if (error(); as error) {
        <p class="error">{{ error }}</p>
      }
    </section>
  `,
})
export class SignSection {
  readonly selected = input<KeyRef | undefined>();
  protected readonly text = signal('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
  protected readonly sign = injectSign(); // { run, pending(), error(), result() }
  protected readonly verified = signal<VerifyReply | undefined>(undefined);
  protected readonly error = signal<string | undefined>(undefined);

  protected async signAndVerify(): Promise<void> {
    const key = this.selected();
    if (!key) return;
    this.error.set(undefined);
    try {
      const { pkcs7 } = await this.sign.run(key, this.text());
      this.verified.set(await verifyDocument(this.text(), pkcs7)); // the backend verifies
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
    }
  }
}
