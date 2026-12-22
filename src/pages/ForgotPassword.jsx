import { Link } from "react-router-dom";
import { Mail, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

function ForgotPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/forgot-password`,
        data
      );

      toast.success(
        response.data?.message ||
          "If an account exists with this email, a password reset link has been sent."
      );
    } catch (error) {
      console.error(
        "Forgot password error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Unable to process password reset request. Please try again."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-layout">
          <div className="auth-info">
            <span className="section-eyebrow">
              PASSWORD RECOVERY
            </span>

            <h1 className="auth-info-title">
              Forgot your password?
              <span> We can help.</span>
            </h1>

            <p className="auth-info-description">
              Enter the email address associated
              with your GreenBasket account and
              we will send you a password reset link.
            </p>

            <div className="auth-benefits">
              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  🔐
                </span>

                <div>
                  <strong>Secure Reset</strong>

                  <p>
                    Your password reset link is
                    securely generated.
                  </p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  📧
                </span>

                <div>
                  <strong>Email Recovery</strong>

                  <p>
                    We will send a reset link to
                    your registered email.
                  </p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  ⏱️
                </span>

                <div>
                  <strong>Limited Time</strong>

                  <p>
                    The reset link remains valid
                    for a limited time.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-icon">
                <Mail size={24} />
              </div>

              <div>
                <h2>Reset Password</h2>

                <p>
                  Enter your account email.
                </p>
              </div>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit(onSubmit)}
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

              <button
                type="submit"
                className="auth-submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Sending Reset Link..."
                  : "Send Reset Link"}
              </button>
            </form>

            <div className="auth-divider">
              <span>
                Remember your password?
              </span>
            </div>

            <Link
              to="/login"
              className="auth-secondary-button"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;