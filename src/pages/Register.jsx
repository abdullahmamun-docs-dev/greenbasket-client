import { User, Mail, Image, Lock, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

function Register() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: "Normal User",
    },
  });

  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/register`,
        data
      );

      console.log("Registration response:", response.data);

      toast.success("Registration successful!");

      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);

      const message =
        error.response?.data?.message ||
        "Registration failed. Please try again.";

      toast.error(message);
    }
  };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-layout">
          <div className="auth-info">
            <span className="section-eyebrow">
              WELCOME TO GREENBASKET
            </span>

            <h1 className="auth-info-title">
              Fresh groceries,
              <span> delivered simply.</span>
            </h1>

            <p className="auth-info-description">
              Create your GreenBasket account and enjoy a simple,
              convenient way to discover fresh groceries and everyday
              essentials.
            </p>

            <div className="auth-benefits">
              <div className="auth-benefit">
                <span className="auth-benefit-icon">🥬</span>

                <div>
                  <strong>Fresh Products</strong>
                  <p>Quality groceries from trusted stores.</p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">🚚</span>

                <div>
                  <strong>Fast Delivery</strong>
                  <p>Get your everyday essentials delivered.</p>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">🔒</span>

                <div>
                  <strong>Secure Shopping</strong>
                  <p>Your account and orders stay protected.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-icon">
                <User size={24} />
              </div>

              <div>
                <h2>Create Account</h2>
                <p>Join GreenBasket today.</p>
              </div>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit(onSubmit)}
            >
              <div className="form-field">
                <label htmlFor="name">Full Name</label>

                <div className="input-wrapper">
                  <User size={18} />

                  <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    {...register("name", {
                      required: "Full name is required",
                    })}
                  />
                </div>

                {errors.name && (
                  <span className="form-error">
                    {errors.name.message}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="email">Email Address</label>

                <div className="input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value:
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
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
                <label htmlFor="photoURL">Photo URL</label>

                <div className="input-wrapper">
                  <Image size={18} />

                  <input
                    id="photoURL"
                    type="url"
                    placeholder="https://example.com/photo.jpg"
                    {...register("photoURL")}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="password">Password</label>

                <div className="input-wrapper">
                  <Lock size={18} />

                  <input
                    id="password"
                    type="password"
                    placeholder="Create a password"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message:
                          "Password must be at least 6 characters",
                      },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z]).*$/,
                        message:
                          "Password must contain uppercase and lowercase letters",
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
                <label htmlFor="role">Account Type</label>

                <div className="input-wrapper">
                  <Users size={18} />

                  <select
                    id="role"
                    {...register("role", {
                      required: "Please select an account type",
                    })}
                  >
                    <option value="Normal User">Normal User</option>
                    <option value="Store Manager">
                      Store Manager
                    </option>
                  </select>
                </div>

                {errors.role && (
                  <span className="form-error">
                    {errors.role.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="auth-submit-button"
              >
                Create Account
              </button>
            </form>

            <div className="auth-divider">
              <span>Already have an account?</span>
            </div>

            <Link
              to="/login"
              className="auth-secondary-button"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;