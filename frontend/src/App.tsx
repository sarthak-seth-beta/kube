import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Issue from './pages/Issue';
import Verify from './pages/Verify';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/issue" element={<Issue />} />
        <Route path="/verify" element={<Verify />} />
      </Routes>
    </Layout>
  );
}

export default App;
