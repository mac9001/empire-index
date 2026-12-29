import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ComparePage } from './pages/ComparePage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { EmpireDetailPage } from './pages/EmpireDetailPage';
import { EmpiresPage } from './pages/EmpiresPage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { ListDetailPage, ListsPage } from './pages/ListsPage';
import {
  AboutPage,
  ContactPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from './pages/StaticPages';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/empires/" element={<EmpiresPage />} />
        <Route path="/empires/:slug/" element={<EmpireDetailPage />} />
        <Route path="/connections/" element={<ConnectionsPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsPage />} />
        <Route path="/lists/:listId/" element={<ListDetailPage />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/governance-types/:id/" element={<GroupPage kind="governance" />} />
        <Route path="/collapse-causes/:id/" element={<GroupPage kind="collapse" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
