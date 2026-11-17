import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Fila } from './pages/Fila';
import { PainelAtendente } from './pages/PainelAtendente';
import { Faq } from './pages/Faq';
import { Contato } from './pages/Contato';
import { Perfil } from './pages/Perfil';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/fila/:sigla" element={<Fila />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/atendente" element={<PainelAtendente />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
