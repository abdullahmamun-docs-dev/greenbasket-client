import { Link, useParams, useNavigate } from "react-router-dom";
import { Lock, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      await axios.post(
        `${API_URL}/auth/reset-password`,
        {
          token,
          password: data.password,
        }
      );

      toast.success(
        "Password reset successful! Please sign in."
      );

      navigate("/login");
    } catch (error) {
      console.error(
        "Reset password error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Unable to reset password. Please try again."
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
              Create a new password.
              <span> Keep your account secure.</span>
            </h1>

            <p className="auth-info-description">
              Choose a strong new password for
              your GreenBasket account.
            </p>

            <div className="auth-benefits">
              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  🔐
                </span>

                <div>
                  <strong>
                    Secure Password
                  </strong>

                  <p>
                    Use a password that is difficult
                    for others to guess.
                  </p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  🛡️
                </span>

                <div>
                  <strong>
                    Account Protection
                  </strong>

                  <p>
                    Your new password will protect
                    your GreenBasket account.
                  </p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  ✅
                </span>

                <div>
                  <strong>
                    Ready to Sign In
                  </strong>

                  <p>
                    After resetting, you can sign
                    in with your new password.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-icon">
                <Lock size={24} />
              </div>

              <div>
                <h2>
                  Reset Password
                </h2>

                <p>
                  Create your new password.
                </p>
              </div>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit(onSubmit)}
            >
              <div className="form-field">
                <label htmlFor="password">
                  New Password
                </label>

                <div className="input-wrapper">
                  <Lock size={18} />

                  <input
                    id="password"
                    type="password"
                    placeholder="Enter new password"
                    {...register("password", {
                      required:
                        "Password is required",
                      minLength: {
                        value: 6,
                        message:
                          "Password must be at least 6 characters",
                      },
                      validate: (value) => {
                        if (!/[A-Z]/.test(value)) {
                          return "Password must contain an uppercase letter";
                        }

                        if (!/[a-z]/.test(value)) {
                          return "Password must contain a lowercase letter";
                        }

                        return true;
                      },
                    })}
                  />
                </div>

                {errors.password && (
                  <span className="form-error">
                    {errors.password.message}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="confirmPassword">
                  Confirm New Password
                </label>

                <div className="input-wrapper">
                  <Lock size={18} />

                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm new password"
                    {...register(
                      "confirmPassword",
                      {
                        required:
                          "Please confirm your password",
                        validate: (value) =>
                          value === password ||
                          "Passwords do not match",
                      }
                    )}
                  />
                </div>

                {errors.confirmPassword && (
                  <span className="form-error">
                    {
                      errors.confirmPassword
                        .message
                    }
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="auth-submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Resetting Password..."
                  : "Reset Password"}
              </button>
            </form>

            <div className="auth-divider">
              <span>Changed your mind?</span>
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

export default ResetPassword;