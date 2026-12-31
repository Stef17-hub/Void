import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PreferencesControls } from './components/PreferencesControls';
import { useSubscriptions } from './hooks/useSubscriptions';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SubscriptionDetailPage } from './pages/SubscriptionDetailPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { SummaryPage } from './pages/SummaryPage';

export function App() {
  const {
    subscriptions,
    isLoading,
    error,
    reload,
    addSubscription,
    updateSubscription,
    updateStatus,
    deleteSubscription,
    restoreSamples,
  } = useSubscriptions();

  return (
    <Layout rightSlot={<PreferencesControls />}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              subscriptions={subscriptions}
              isLoading={isLoading}
              error={error}
              onRetry={reload}
            />
          }
        />
        <Route
          path="/suscripciones"
          element={
            <SubscriptionsPage
              subscriptions={subscriptions}
              isLoading={isLoading}
              error={error}
              onRetry={reload}
              onCreate={addSubscription}
              onUpdate={updateSubscription}
              onChangeStatus={updateStatus}
              onDelete={deleteSubscription}
              onRestoreSamples={restoreSamples}
            />
          }
        />
        <Route
          path="/suscripciones/:id"
          element={
            <SubscriptionDetailPage
              subscriptions={subscriptions}
              isLoading={isLoading}
              error={error}
              onRetry={reload}
              onUpdate={updateSubscription}
              onChangeStatus={updateStatus}
              onDelete={deleteSubscription}
            />
          }
        />
        <Route
          path="/resumen"
          element={
            <SummaryPage
              subscriptions={subscriptions}
              isLoading={isLoading}
              error={error}
              onRetry={reload}
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default App;