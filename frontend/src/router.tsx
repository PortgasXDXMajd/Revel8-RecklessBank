import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import AccountsListPage from './pages/AccountsListPage';
import AccountDetailPage from './pages/AccountDetailPage';

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Navigate to="/accounts" replace /> },
      { path: '/accounts', element: <AccountsListPage /> },
      { path: '/accounts/:id', element: <AccountDetailPage /> },
    ],
  },
]);
