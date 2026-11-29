import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import type { LoginReply } from '@examples/shared/api';
import { injectLogin, type KeyRef, keyRefId, keyRefLabel } from '@imzokit/angular';

@Component({
  selector: 'app-login-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h2>1. Kirish</h2>
      @if (desktop()) {
        <select aria-label="Kalit" [value]="selectedId()" (change)="choose.emit($any($event.target).value)">
          @for (k of keys(); track id(k)) {
            <option [value]="id(k)">{{ label(k) }}</option>
          }
        </select>
      }
      <p class="row">
        @if (desktop()) {
          <button type="button" [disabled]="login.pending() || !selected()" (click)="withKey()">
            Kalit bilan kirish
          </button>
        }
        <button type="button" class="secondary" [disabled]="login.pending()" (click)="withMobile()">
          E-IMZO ilovasi (ID-karta)
        </button>
      </p>
      @let prompt = login.prompt();
      @if (prompt?.type === 'qr') {
        <!-- The SVG is generated locally by @imzokit/mobile and trusted explicitly below. -->
        <div class="qr"><div [innerHTML]="qrSvg()"></div><p>E-IMZO ilovasida QR kodni skanerlang</p></div>
      } @else if (prompt?.type === 'deeplink') {
        <a [href]="deeplink()">E-IMZO ilovasini ochish</a>
      }
      @if (user(); as user) {
        <p class="ok">Kirdingiz ✓</p>
        <dl>
          <dt>F.I.Sh.</dt><dd>{{ user.name }}</dd>
          <dt>JShShIR</dt><dd>{{ user.pinfl ?? '—' }}</dd>
          <dt>STIR</dt><dd>{{ user.tin ?? '—' }}</dd>
        </dl>
      }
      @if (login.error(); as error) {
        <p class="error">{{ error.message }}</p>
      }
    </section>
  `,
})
export class LoginSection {
  readonly keys = input.required<readonly KeyRef[]>();
  readonly selected = input<KeyRef | undefined>();
  readonly desktop = input(false);
  readonly choose = output<string>();

  private readonly sanitizer = inject(DomSanitizer);

  // Challenge → sign → POST /api/auth/login (or the E-IMZO app via QR / deeplink).
  protected readonly login = injectLogin<LoginReply>();
  protected readonly user = computed(() => this.login.result()?.user);
  protected readonly selectedId = computed(() => {
    const key = this.selected();
    return key ? keyRefId(key) : '';
  });
  protected readonly qrSvg = computed(() => {
    const prompt = this.login.prompt();
    return prompt?.type === 'qr' ? this.sanitizer.bypassSecurityTrustHtml(prompt.svg) : '';
  });
  protected readonly deeplink = computed(() => {
    const prompt = this.login.prompt();
    return prompt?.type === 'deeplink' ? prompt.url : '';
  });
  protected readonly id = keyRefId;
  protected readonly label = keyRefLabel;

  protected withKey(): void {
    const key = this.selected();
    if (key) this.login.run(key).catch(() => {});
  }

  protected withMobile(): void {
    this.login.run('mobile').catch(() => {});
  }
}
