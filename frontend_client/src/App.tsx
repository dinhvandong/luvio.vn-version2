import { BrowserRouter } from 'react-router-dom';
import { AppShell } from './micro-frontends/shell/AppShell';

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
