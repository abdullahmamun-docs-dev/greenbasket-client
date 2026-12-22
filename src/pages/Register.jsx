import { useCallback, useEffect } from "react";
import { User, Mail, Image, Lock, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const Register = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      role: "Normal User",
    },
  });

  const onSubmit = async (data) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/register`,
        data
      );

      toast.success(
        response.data?.message || "Registration successful!"
      );

      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);

      toast.error(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    }
  };

  const handleGoogleRegister = useCallback(
    async (response) => {
      try {
        const result = await axios.post(
          `${API_URL}/auth/google`,
          {
            credential: response.credential,
          }
        );

        toast.success(
          result.data?.user?.role === "Customer"
            ? "Google account created successfully!"
            : "Google login successful!"
        );

        navigate("/login");
      } catch (error) {
        console.error("Google registration error:", error);

        toast.error(
          error.response?.data?.message ||
            "Google registration failed. Please try again."
        );
      }
    },
    [navigate]
  );

  useEffect(() => {
    const scriptId = "google-identity-services";

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id) {
        return;
      }

      const googleButton = document.getElementById(
        "google-register-button"
      );

      if (!googleButton) {
        return;
      }

      googleButton.innerHTML = "";

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleRegister,
      });

      window.google.accounts.id.renderButton(
        googleButton,
        {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          logo_alignment: "left",
        }
      );
    };

    const existingScript =
      document.getElementById(scriptId);

    if (!existingScript) {
      const script = document.createElement("script");

      script.id = scriptId;
      script.src =
        "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = renderGoogleButton;

      document.body.appendChild(script);
    } else if (window.google?.accounts?.id) {
      renderGoogleButton();
    }

    return () => {
      const googleButton = document.getElementById(
        "google-register-button"
      );

      if (googleButton) {
        googleButton.innerHTML = "";
      }
    };
  }, [handleGoogleRegister]);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Join GreenBasket today.</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="auth-form"
        >
          <div className="form-group">
            <label>Full Name</label>

            <div className="input-wrapper">
              <User size={18} />

              <input
                type="text"
                placeholder="Enter your full name"
                {...register("name", {
                  required: "Full name is required",
                })}
              />
            </div>

            {errors.name && (
              <p className="form-error">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Email Address</label>

            <div className="input-wrapper">
              <Mail size={18} />

              <input
                type="email"
                placeholder="Enter your email"
                {...register("email", {
                  required: "Email is required",
                })}
              />
            </div>

            {errors.email && (
              <p className="form-error">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Photo URL</label>

            <div className="input-wrapper">
              <Image size={18} />

              <input
                type="url"
                placeholder="https://example.com/photo.jpg"
                {...register("photoURL")}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>

            <div className="input-wrapper">
              <Lock size={18} />

              <input
                type="password"
                placeholder="Create a password"
                {...register("password", {
                  required: "Password is required",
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
              <p className="form-error">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Account Type</label>

            <div className="input-wrapper">
              <Users size={18} />

              <select {...register("role")}>
                <option value="Normal User">
                  Normal User
                </option>

                <option value="Store Manager">
                  Store Manager
                </option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Creating Account..."
              : "Create Account"}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <div
          className="google-register-container"
          style={{
            display: "flex",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <div id="google-register-button"></div>
        </div>

        <div className="auth-divider">
          <span>Already have an account?</span>
        </div>

        <div className="auth-footer">
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
};



export default Register;