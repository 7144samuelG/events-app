import "./globals.css"

import { RouterProvider, createRouter, createRootRoute, createRoute } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from './components/ui/sonner';
import EventListPage from './pages/EventListPage';
import EventDetailPage from './pages/EventDetailPage';
import CreateEventPage from './pages/CreateEventPage';
import EditEventPage from './pages/EditEventPage';
import DashboardPage from './pages/DashboardPage';
import Layout from './components/Layout';



const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: EventListPage,
});

const eventDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/event/$eventId',
  component: EventDetailPage,
});

const createEventRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/create',
  component: CreateEventPage,
});

const editEventRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/edit/$eventId',
  component: EditEventPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: DashboardPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  eventDetailRoute,
  createEventRoute,
  editEventRoute,
  dashboardRoute,
]);

const router = createRouter({ routeTree });


export default function App() {
  return (
   
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <RouterProvider router={router} />
        <Toaster />
      </ThemeProvider>
  
  );
}
