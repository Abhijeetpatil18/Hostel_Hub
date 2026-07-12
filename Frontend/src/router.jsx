import { createBrowserRouter, Navigate } from "react-router-dom";
import Register from "./components/Register";
import App from "./App";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Students from "./components/Students";
import Rooms from "./components/Rooms";
import Complaints from "./components/Complaints";
import Home from "./components/Home";
import Fees from "./components/Fees";
import ProtectedRoute from "./components/ProtectedRoute";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/app" replace />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/app",
        element: <App />,
        errorElement: <div>Oops! Something went wrong.</div>,
        children: [
          {
            index: true,
            element: <Home />,
          },
          {
            path: "profile",
            element: <Profile />,
          },
          {
            path: "complaints",
            element: <Complaints />,
          },
          {
            element: <ProtectedRoute allowedRoles={["warden"]} />,
            children: [
              {
                path: "students",
                element: <Students />,
              },
              {
                path: "rooms",
                element: <Rooms />,
              },
              {
                path: "fees",
                element: <Fees />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
]);

export default router;
