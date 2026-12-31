import { User, Mail, Image, Lock, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth-client";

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
      const result = await authClient.signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
        callbackURL: `${window.location.origin}/login`,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Registration failed."
        );
      }

      toast.success("Registration successful!");

      navigate("/login");
    } catch (error) {
      console.error(
        "Better Auth registration error:",
        error
      );

      toast.error(
        error.message ||
          "Registration failed. Please try again."
      );
    }
  };

  const handleGoogleRegister = async () => {
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/`,
      });

      if (result.error) {
        throw new Error(
          result.error.message ||
            "Google registration failed."
        );
      }
    } catch (error) {
      console.error(
        "Better Auth Google registration error:",
        error
      );

      toast.error(
        error.message ||
          "Google registration failed. Please try again."
      );
    }
  };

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

        <button
          type="button"
          className="auth-secondary-button"
          onClick={handleGoogleRegister}
        >
          Continue with Google
        </button>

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