import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { createGlobalStyle } from 'styled-components';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EditPresentation from './pages/EditPresentation';
import PreviewPage from './pages/PreviewPage';

const GlobalStyle = createGlobalStyle`
  html {
    font-size: calc((1vw + 1vh) * 0.5);
  }

  body {
    margin: 0;
    padding: 0;
    font-family: Arial, sans-serif;
  }
`;

function App() {
  return (
    <>
      <GlobalStyle />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/edit/:id/:pageNumber?" element={<EditPresentation />} />
          <Route path="/preview/:id/:pageNumber?" element={<PreviewPage />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
