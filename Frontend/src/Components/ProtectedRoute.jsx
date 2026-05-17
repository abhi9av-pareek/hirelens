import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, user, allowedRoles }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === "recruiter"
        ? "/recruiter/dashboard"
        : user.role === "admin"
          ? "/admin/dashboard"
          : "/candidate/portal";

    return <Navigate to={fallback} replace />;
  }

  return children;
}
