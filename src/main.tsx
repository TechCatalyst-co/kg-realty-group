import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BuyingBuddyProvider} from '@buyingbuddy/react';
import App from './App.tsx';
// @ts-expect-error CSS is loaded by the bundler and has no TypeScript module declaration.
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BuyingBuddyProvider activationKey="qM2YcDQb">
      <App />
    </BuyingBuddyProvider>
  </StrictMode>,
);
