import {
  createBrowserRouter,
  isRouteErrorResponse,
  Navigate,
  redirect,
  RouterProvider,
  useRouteError,
  type MiddlewareFunction,
  type RouteObject,
} from "react-router-dom";
import Conversation from "../page/user/Conversation";
import UserTools from "../page/user/Tools";
import Privacy from "../page/user/privacy";
import Dashboard from "../page/admin/Dashboard";
import Providers from "../page/admin/Providers";
import AdminTools from "../page/admin/Tools";
import AdminLayout from "../layouts/admin/AdminLayout";
import User from "../page/admin/User";
import Layout from "../layouts/user/Layout";
import Login from "../page/auth/Login";
import SignUp from "../page/auth/SignUp";
import ResetPassword from "../page/auth/ResetPassword";
import EmailVerification from "../page/auth/EmailVerification";
import GoogleCallback from "../page/auth/GoogleCallback";
import { useUserStore } from "../stores/UserStore";
import { queryClient } from "../lib/queryClient";
import SharedConversation from "../page/user/SharedConversation";
import { buildLoginRedirectUrl, getPostLoginRedirectPath } from "../lib/authRedirect";

const authRedirectMiddleware: MiddlewareFunction = ({ request }, next) => {
  const { user } = useUserStore.getState();
  if (user && user.id) {
    const url = new URL(request.url);
    const redirectParam = url.searchParams.get("redirect");
    return redirect(
      redirectParam ? getPostLoginRedirectPath(redirectParam, user.roleId) : "/new",
    );
  }
  return next();
};

const authMiddleware: MiddlewareFunction = ({ request }, next) => {
  const { user } = useUserStore.getState();

  if (!user || !user.id) {
    queryClient.clear();
    const url = new URL(request.url);
    return redirect(buildLoginRedirectUrl(`${url.pathname}${url.search}`));
  }
  return next();
};

const authAdminMiddleware: MiddlewareFunction = ({ request }, next) => {
  const { user } = useUserStore.getState();

  if (user && user.id) {
    if (user.roleId == 1) {
      return next();
    }
    return redirect("/new");
  }
  queryClient.clear();
  const url = new URL(request.url);
  return redirect(buildLoginRedirectUrl(`${url.pathname}${url.search}`));
};

function CustomErrorPage() {
  const error = useRouteError();
  let errorMessage: string;

  if (isRouteErrorResponse(error)) {
    // error is narrowed to ErrorResponse type
    errorMessage = error.statusText || error.data?.message || "Unknown router error";
  } else if (error instanceof Error) {
    // standard JS/TS error object
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  } else {
    console.error(error);
    errorMessage = "An unknown error occurred.";
  }

  return (
    <div className="flex flex-col w-full h-dvh items-center justify-center">
      <h1 className="text-6xl font-bold my-2">Oops!</h1>
      <p className="text-xl">Unexpected error occurred.</p>
      <p className="text-base">{errorMessage}</p>
    </div>
  );
}

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Layout />,
    errorElement: <CustomErrorPage />,
    children: [
      {
        path: "tools",
        element: <UserTools />,
        middleware: [authMiddleware],
      },
      {
        path: ":id",
        element: <Conversation />,
        middleware: [authMiddleware],
      },
      {
        path: "",
        element: <Navigate to="/new" replace />,
      },
    ],
  },
  {
    path: "/share/:id",
    element: <SharedConversation />,
    errorElement: <CustomErrorPage />,
  },
  {
    path: "/auth",
    middleware: [authRedirectMiddleware],
    errorElement: <CustomErrorPage />,
    children: [
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "signUp",
        element: <SignUp />,
      },
      {
        path: "reset",
        element: <ResetPassword />,
      },
      {
        path: "verify-email/:id",
        element: <EmailVerification />,
      },
      {
        // Public route — no authRedirectMiddleware so it always renders
        path: "google/callback",
        element: <GoogleCallback />,
      },
    ],
  },
  {
    path: "privacy",
    element: <Privacy />,
  },
  {
    path: "*",
    element: <Navigate to="/new" replace />,
  },
  {
    path: "admin",
    element: <AdminLayout />,
    middleware: [authAdminMiddleware],
    errorElement: <CustomErrorPage />,
    children: [
      {
        path: "",
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "user",
        element: <User />,
      },
      {
        path: "providers",
        element: <Providers />,
      },
      {
        path: "tools",
        element: <AdminTools />,
      },
    ],
  },
];

const router = createBrowserRouter(routes);

export default function AppRoutes(): React.ReactElement {
  return <RouterProvider router={router} />;
}
