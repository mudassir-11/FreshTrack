import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ItemManager from './components/ItemManager';
import PurchaseTracker from './components/PurchaseTracker';
import PurchaseHistory from './components/PurchaseHistory';
import QualityGuide from './components/QualityGuide';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<ItemManager />} />
          <Route path="/purchases" element={<PurchaseTracker />} />
          <Route path="/history" element={<PurchaseHistory />} />
          <Route path="/guide" element={<QualityGuide />} />
        </Routes>
      </Layout>
    </Router>
  );
}
