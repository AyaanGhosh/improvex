import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { MainLayout } from './layouts/MainLayout';
import { AboutPage } from './pages/AboutPage';
import { AddRequirementPage } from './pages/AddRequirementPage';
import { AdminPage } from './pages/AdminPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { BugDetailPage } from './pages/BugDetailPage';
import { DeveloperDashboardPage } from './pages/DeveloperDashboardPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/PasswordPages';
import { PlatformDetailPage } from './pages/PlatformDetailPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportBugPage } from './pages/ReportBugPage';
import { RequirementDetailPage } from './pages/RequirementDetailPage';
import { RequirementsMarketplacePage } from './pages/RequirementsMarketplacePage';
import { DashboardRewardsPage, RewardsPublicPage } from './pages/RewardsPage';
import { SetupGuidePage } from './pages/SetupGuidePage';
import {
  DashboardOverviewPage,
  MyBugsPage,
  MyRequirementsPage,
  MyReviewsPage,
  NotificationsPage,
  ProfileSettingsPage,
  SavedIdeasPage,
} from './pages/UserDashboardPages';
import { WriteReviewPage } from './pages/WriteReviewPage';

const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-xl px-4 py-24 text-center">
    <div className="glass-panel rounded-3xl p-10">
      <h1 className="font-display text-3xl font-extrabold text-white">404 — Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-400">
        The route you requested does not exist on ImproveX 2.0.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-6 py-2.5 text-sm font-semibold text-white"
      >
        Return Home
      </Link>
    </div>
  </div>
);

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <MainLayout>
            <Routes>
              {/* Public Discovery Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/platforms/:slug" element={<PlatformDetailPage />} />
              <Route path="/requirements" element={<RequirementsMarketplacePage />} />
              <Route path="/requirements/:id" element={<RequirementDetailPage />} />
              <Route path="/bugs/:id" element={<BugDetailPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/rewards" element={<RewardsPublicPage />} />
              <Route path="/developer" element={<DeveloperDashboardPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/setup" element={<SetupGuidePage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />

              {/* Protected Submission Routes */}
              <Route
                path="/report-bug"
                element={
                  <ProtectedRoute>
                    <ReportBugPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/platforms/:slug/report-bug"
                element={
                  <ProtectedRoute>
                    <ReportBugPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/platforms/:slug/write-review"
                element={
                  <ProtectedRoute>
                    <WriteReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/add-requirement"
                element={
                  <ProtectedRoute>
                    <AddRequirementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/platforms/:slug/add-requirement"
                element={
                  <ProtectedRoute>
                    <AddRequirementPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected User Dashboard Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardOverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/bugs"
                element={
                  <ProtectedRoute>
                    <MyBugsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/reviews"
                element={
                  <ProtectedRoute>
                    <MyReviewsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/requirements"
                element={
                  <ProtectedRoute>
                    <MyRequirementsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/saved"
                element={
                  <ProtectedRoute>
                    <SavedIdeasPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/notifications"
                element={
                  <ProtectedRoute>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/rewards"
                element={
                  <ProtectedRoute>
                    <DashboardRewardsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/settings"
                element={
                  <ProtectedRoute>
                    <ProfileSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Moderation Admin Route */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </MainLayout>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
