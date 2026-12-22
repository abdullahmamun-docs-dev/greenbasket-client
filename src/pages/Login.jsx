import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useCallback, useEffect } from "react";
import { Lock, Mail, LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

const API_URL = import.meta.env.VITE_API_URL;
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID;

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const from =
    location.state?.from?.pathname || "/";

  const handleGoogleLogin = useCallback(
    async (response) => {
      try {
        const result = await axios.post(
          `${API_URL}/auth/google`,
          {
            credential: response.credential,
          }
        );

        const { token, user } = result.data;

        login(user, token);

        toast.success(
          "Google login successful!"
        );

        navigate(from, {
          replace: true,
        });
      } catch (error) {
        console.error(
          "Google login error:",
          error
        );

        const message =
          error.response?.data?.message ||
          "Google login failed. Please try again.";

        toast.error(message);
      }
    },
    [login, navigate, from]
  );

  // Load Google Identity Services
  useEffect(() => {
    const scriptId =
      "google-identity-services";

    if (
      !document.getElementById(scriptId)
    ) {
      const script =
        document.createElement("script");

      script.id = scriptId;
      script.src =
        "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;

      document.body.appendChild(script);
    }

    window.handleGoogleLogin =
      handleGoogleLogin;

    return () => {
      delete window.handleGoogleLogin;
    };
  }, [handleGoogleLogin]);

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
      const response = await axios.post(
        `${API_URL}/auth/login`,
        data
      );

      const { token, user } = response.data;

      login(user, token);

      console.log(
        "Logged in user:",
        user
      );

      toast.success(
        "Login successful!"
      );

      navigate(from, {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      const message =
        error.response?.data?.message ||
        "Login failed. Please try again.";

      toast.error(message);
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

            {/* Google Login */}
            <div className="google-login-container">
              <div
                id="g_id_onload"
                data-client_id={
                  GOOGLE_CLIENT_ID
                }
                data-callback="handleGoogleLogin"
                data-auto_prompt="false"
              ></div>

              <div
                className="g_id_signin"
                data-type="standard"
                data-size="large"
                data-theme="outline"
                data-text="continue_with"
                data-shape="rectangular"
                data-logo_alignment="left"
                data-width="100%"
              ></div>
            </div>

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