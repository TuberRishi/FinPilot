import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import Workspace from './pages/Workspace';
import GoalPlanner from './pages/GoalPlanner';
import PortfolioAnalyzer from './pages/PortfolioAnalyzer';
import FinancialHealth from './pages/FinancialHealth';
import Reports from './pages/Reports';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="workspace" element={<Workspace />} />
          <Route path="goals" element={<GoalPlanner />} />
          <Route path="portfolio" element={<PortfolioAnalyzer />} />
          <Route path="health" element={<FinancialHealth />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </Router>
  );
}
