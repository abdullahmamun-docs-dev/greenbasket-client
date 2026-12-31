import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Lock, Mail, LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { authClient } from "../lib/auth-client";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const from =
    location.state?.from?.pathname || "/";

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const result =
        await authClient.signIn.email({
          email: data.email,
          password: data.password,
        });

      if (result.error) {
        throw new Error(
          result.error.message ||
            "Login failed."
        );
      }

      const session =
        await authClient.getSession();

      if (session.error || !session.data) {
        throw new Error(
          "Login succeeded, but session could not be loaded."
        );
      }

      const user = session.data.user;

      login(user, null);

      toast.success(
        "Login successful!"
      );

      navigate(from, {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Better Auth login error:",
        error
      );

      toast.error(
        error.message ||
          "Login failed. Please try again."
      );
    }
  };

  const handleGoogleLogin =
    async () => {
      try {
        const result =
          await authClient.signIn.social({
            provider: "google",
            callbackURL: `${window.location.origin}${from}`,
          });

        if (result.error) {
          throw new Error(
            result.error.message ||
              "Google login failed."
          );
        }
      } catch (error) {
        console.error(
          "Better Auth Google login error:",
          error
        );

        toast.error(
          error.message ||
            "Google login failed. Please try again."
        );
      }
    };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-layout">
          <div className="auth-info">
            <span className="section-eyebrow">
              WELCOME BACK
            </span>

            <h1 className="auth-info-title">
              Fresh groceries,
              <span> just a login away.</span>
            </h1>

            <p className="auth-info-description">
              Sign in to your GreenBasket
              account and continue shopping
              for fresh groceries and everyday
              essentials.
            </p>

            <div className="auth-benefits">
              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  🥬
                </span>

                <div>
                  <strong>
                    Fresh Products
                  </strong>

                  <p>
                    Quality groceries from
                    trusted stores.
                  </p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  🛒
                </span>

                <div>
                  <strong>
                    Easy Shopping
                  </strong>

                  <p>
                    Find your everyday
                    essentials in one place.
                  </p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  🚚
                </span>

                <div>
                  <strong>
                    Fast Delivery
                  </strong>

                  <p>
                    Get your groceries delivered
                    conveniently.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-icon">
                <LogIn size={24} />
              </div>

              <div>
                <h2>
                  Welcome Back
                </h2>

                <p>
                  Sign in to your account.
                </p>
              </div>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit(
                onSubmit
              )}
            >
              <div className="form-field">
                <label htmlFor="email">
                  Email Address
                </label>

                <div className="input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    {...register("email", {
                      required:
                        "Email is required",

                      pattern: {
                        value:
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message:
                          "Enter a valid email address",
                      },
                    })}
                  />
                </div>

                {errors.email && (
                  <span className="form-error">
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="password">
                  Password
                </label>

                <div className="input-wrapper">
                  <Lock size={18} />

                  <input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    {...register(
                      "password",
                      {
                        required:
                          "Password is required",
                      }
                    )}
                  />
                </div>

                {errors.password && (
                  <span className="form-error">
                    {errors.password.message}
                  </span>
                )}
              </div>

              <div className="auth-forgot-row">
                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                className="auth-submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Signing In..."
                  : "Sign In"}
              </button>
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="auth-secondary-button"
              onClick={handleGoogleLogin}
            >
              Continue with Google
            </button>

            <div className="auth-divider">
              <span>
                Don't have an account?
              </span>
            </div>

            <Link
              to="/register"
              className="auth-secondary-button"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;