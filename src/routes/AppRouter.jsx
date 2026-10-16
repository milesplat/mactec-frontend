import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ProfilePage from '../pages/ProfilePage';
import NotFoundPage from '../pages/NotFoundPage';
import MainLayout from '../layouts/MainLayout';
import SearchPage from '../pages/SearchPage';
import MessagesPage from '../pages/MessagesPage';
import NotificationsPage from '../pages/NotificationsPage';
import SettingsPage from '../pages/SettingsPage';
import PostPage from '../pages/PostPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import CompleteProfilePage from '../pages/CompleteProfilePage';
import ProtectedRoute from '../components/ProtectedRoute';
import AccountSettingsPage from '../pages/AccountSettingsPage';
import ChangeNamePage from '../pages/ChangeNamePage';
import ChangeEmailPage from '../pages/ChangeEmailPage';
import ChangePasswordPage from '../pages/ChangePasswordPage';
import SavedPostsPage from '../pages/SavedPostsPage';
import EditPostPage from '../pages/EditPostPage';
import EditProfilePage from '../pages/EditProfilePage';
import FollowersFollowingPage from '../pages/FollowersFollowingPage';
import AdminLoginPage from "../pages/AdminLoginPage";
import ReportsDashboardPage from "../pages/ReportsDashboardPage";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
       <Route path="/admin/login" element={<AdminLoginPage />} />

<Route
  path="/admin/reports"
  element={<ReportsDashboardPage />}
/>

        <Route
          path="/"
          element={
            <MainLayout>
              <HomePage />
            </MainLayout>
          }
        />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/complete-profile"
          element={
            <ProtectedRoute>
              <CompleteProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/:id"
          element={
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          }
        />

        <Route
          path="/edit-profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <EditProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/:id/followers"
          element={
            <ProtectedRoute>
              <MainLayout>
                <FollowersFollowingPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/:id/following"
          element={
            <ProtectedRoute>
              <MainLayout>
                <FollowersFollowingPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        <Route
          path="*"
          element={
            <MainLayout>
              <NotFoundPage />
            </MainLayout>
          }
        />

        <Route
          path="/search"
          element={
            <MainLayout>
              <SearchPage />
            </MainLayout>
          }
        />

        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MessagesPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <MainLayout>
                <NotificationsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/account-settings"
          element={
            <ProtectedRoute>
              <MainLayout>
                <AccountSettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/change-name"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ChangeNamePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/change-email"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ChangeEmailPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ChangePasswordPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/saved-posts"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SavedPostsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-post/:postId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <EditPostPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/post/:id"
          element={
            <MainLayout>
              <PostPage />
            </MainLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
