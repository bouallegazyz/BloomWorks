import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Loader from './components/Loader.jsx';
import { ROLES, homeForRole } from './lib/roles.js';

const Home = lazy(() => import('./pages/public/Home.jsx'));
const ProjectDetail = lazy(() => import('./pages/public/ProjectDetail.jsx'));
const Login = lazy(() => import('./pages/auth/Login.jsx'));

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const ProjectsList = lazy(() => import('./pages/admin/ProjectsList.jsx'));
const ProjectEditor = lazy(() => import('./pages/admin/ProjectEditor.jsx'));
const Designs = lazy(() => import('./pages/admin/Designs.jsx'));
const DesignDetail = lazy(() => import('./pages/admin/DesignDetail.jsx'));
const Models = lazy(() => import('./pages/admin/Models.jsx'));
const Tours = lazy(() => import('./pages/admin/Tours.jsx'));
const Locations = lazy(() => import('./pages/admin/Locations.jsx'));
const Amenities = lazy(() => import('./pages/admin/Amenities.jsx'));
const Technologies = lazy(() => import('./pages/admin/Technologies.jsx'));
const Documents = lazy(() => import('./pages/admin/Documents.jsx'));
const Users = lazy(() => import('./pages/admin/Users.jsx'));
const Settings = lazy(() => import('./pages/admin/Settings.jsx'));

/**
 * Garde de route unique : exige une session, puis vérifie le rôle.
 *
 * - session absente        → /connexion
 * - rôle non autorisé      → accueil du rôle de l'utilisateur (+ toast)
 * - `roles` omis           → simple exigence d'authentification
 *
 * Le back-end applique déjà `authorize(role)` sur chaque route ; cette garde
 * évite qu'un utilisateur atterrisse sur un écran qui ne fera que collecter
 * des 403 silencieux.
 */
function RequireRole({ roles, children }) {
  const { user, ready } = useAuth();
  const { toast } = useToast();
  const location = useLocation();

  const denied = ready && Boolean(user) && Boolean(roles) && !roles.includes(user.role);

  useEffect(() => {
    if (denied) toast("Section réservée : votre rôle n'y a pas accès", 'error');
  }, [denied, location.pathname, toast]);

  if (!ready) return <Loader full />;
  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  if (denied) return <Navigate to={homeForRole(user.role)} replace />;
  return children;
}

function Shell({ children }) {
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ScrollToTop />
        <Shell>
          <Suspense fallback={<Loader full />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projets/:slug" element={<ProjectDetail />} />
              <Route path="/connexion" element={<Login />} />

              <Route
                path="/admin"
                element={
                  <RequireRole roles={[ROLES.ADMIN]}>
                    <AdminLayout />
                  </RequireRole>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="projets" element={<ProjectsList />} />
                <Route path="projets/nouveau" element={<ProjectEditor />} />
                <Route path="projets/:id" element={<ProjectEditor />} />
                <Route path="designs" element={<Designs />} />
                <Route path="designs/:id" element={<DesignDetail />} />
                <Route path="modeles-3d" element={<Models />} />
                <Route path="visites-360" element={<Tours />} />
                <Route path="localisations" element={<Locations />} />
                <Route path="commodites" element={<Amenities />} />
                <Route path="technologies" element={<Technologies />} />
                <Route path="documents" element={<Documents />} />
                <Route path="utilisateurs" element={<Users />} />
                <Route path="reglages" element={<Settings />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>

              {/*
                L'espace designer arrive dans une étape ultérieure ; il se
                branchera ici avec <RequireRole roles={[ROLES.DESIGNER]}>.
              */}

              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </Shell>
      </ToastProvider>
    </AuthProvider>
  );
}
