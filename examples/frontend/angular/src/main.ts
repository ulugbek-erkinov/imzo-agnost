import { bootstrapApplication } from '@angular/platform-browser';
import { imzoOptions } from '@examples/shared/imzo';
import { provideImzo } from '@imzokit/angular';
import { App } from './app/app';

// provideImzo creates the store, finds E-IMZO and unloads keys when the app is destroyed.
imzoOptions()
  .then((options) => bootstrapApplication(App, { providers: [provideImzo(options)] }))
  .catch((error: unknown) => console.error(error));
