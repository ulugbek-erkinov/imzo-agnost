import { Demo } from './demo';

// The page is a server component; E-IMZO lives in the browser, so the demo is a client component.
export default function Page() {
  return <Demo />;
}
