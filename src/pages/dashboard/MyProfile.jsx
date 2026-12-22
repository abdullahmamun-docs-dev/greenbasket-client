import { useState } from "react";

import {
  CalendarDays,
  Check,
  Mail,
  Pencil,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";
import { updateProfile } from "../../services/authService";

import { getAvatarUrl } from "../../utils/avatar";  


function MyProfile() {
  const {
    user,
    token,
    updateUser,
  } = useAuth();

  const [isEditing, setIsEditing] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [formData, setFormData] =
    useState({
      name: user?.name || "",
      photoURL: user?.photoURL || "",
    });

  

  const userName =
    user?.name || "GreenBasket User";

  const userEmail =
    user?.email || "Not available";

  const userRole =
    user?.role || "Normal User";

  const userInitial =
    userName.charAt(0).toUpperCase();

  const roleLabel =
    userRole === "Store Manager"
      ? "Store Manager"
      : userRole === "Admin"
        ? "Administrator"
        : "Normal User";

  const handleInputChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({
      name: user?.name || "",
      photoURL: user?.photoURL || "",
    });

    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      photoURL: user?.photoURL || "",
    });

    setIsEditing(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName =
      formData.name.trim();

    const trimmedPhotoURL =
      formData.photoURL.trim();

    if (!trimmedName) {
      toast.error(
        "Full name is required."
      );

      return;
    }

    if (!token) {
      toast.error(
        "Authentication token is missing."
      );

      return;
    }

    try {
      setIsSaving(true);

      const response =
        await updateProfile(
          {
            name: trimmedName,
            photoURL:
              trimmedPhotoURL,
          },
          token
        );

      if (!response?.user) {
        throw new Error(
          "Profile update failed."
        );
      }

      updateUser(response.user);

      setIsEditing(false);

      toast.success(
        "Profile updated successfully."
      );
    } catch (error) {
      console.error(
        "Profile update error:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="dashboard-page my-profile-page">
      <div className="container">

        {/* HEADER */}

        <div className="dashboard-page-header my-profile-header">
          <div>
            <span className="section-eyebrow">
              ACCOUNT SETTINGS
            </span>

            <h1>
              My Profile
            </h1>

            <p>
              View your GreenBasket account
              information and profile details.
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={handleEdit}
              className="profile-edit-button"
            >
              <Pencil size={14} />
              Edit Profile
            </button>
          )}
        </div>

        {/* EDIT PROFILE */}

        {isEditing && (
          <section className="my-profile-edit-card">

            <div className="my-profile-card-header">

              <div>
                <span className="section-eyebrow">
                  EDIT PROFILE
                </span>

                <h2>
                  Update Your Information
                </h2>

                <p>
                  Update your name and profile
                  photo URL.
                </p>
              </div>

            </div>

            <form
              onSubmit={handleSubmit}
              className="my-profile-edit-form"
            >

              <div className="my-profile-form-group">

                <label htmlFor="profile-name">
                  Full Name
                </label>

                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={
                    handleInputChange
                  }
                  placeholder="Enter your full name"
                  disabled={isSaving}
                />

              </div>

              <div className="my-profile-form-group">

                <label htmlFor="profile-photo">
                  Photo URL
                </label>

                <input
                  id="profile-photo"
                  name="photoURL"
                  type="url"
                  value={
                    formData.photoURL
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="https://example.com/photo.jpg"
                  disabled={isSaving}
                />

              </div>

              <div className="my-profile-edit-actions">

                <button
                  type="button"
                  onClick={handleCancel}
                  className="profile-cancel-button"
                  disabled={isSaving}
                >
                  <X size={15} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={isSaving}
                >
                  <Check size={15} />

                  {isSaving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </section>
        )}

        {/* PROFILE CONTENT */}

        <div className="my-profile-layout">

          {/* PROFILE CARD */}

          <section className="my-profile-main-card">

            <div className="my-profile-cover">
              <div className="my-profile-cover-pattern" />
            </div>

            <div className="my-profile-main-content">

              <div className="my-profile-avatar-wrapper">
                <div className="my-profile-avatar">

                  {user?.photoURL ? (
                    <>
                      <img
                        src={getAvatarUrl(user?.photoURL, user?.name)}
                        alt={userName}
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          event.currentTarget.style.display =
                            "none";

                          event.currentTarget.nextElementSibling.hidden =
                            false;
                        }}
                      />

                      <span hidden>
                        {userInitial}
                      </span>
                    </>
                  ) : (
                    <span>
                      {userInitial}
                    </span>
                  )}

                </div>
              </div>

              <div className="my-profile-identity">

                <div>
                  <h2>
                    {userName}
                  </h2>

                  <p>
                    {userEmail}
                  </p>
                </div>

                <span className="my-profile-role-badge">
                  <ShieldCheck size={13} />
                  {roleLabel}
                </span>

              </div>

            </div>

          </section>

          {/* ACCOUNT INFORMATION */}

          <section className="my-profile-info-card">

            <div className="my-profile-card-header">

              <div>
                <span className="section-eyebrow">
                  ACCOUNT
                </span>

                <h2>
                  Account Information
                </h2>

                <p>
                  Your registered GreenBasket
                  account details.
                </p>
              </div>

              <div className="my-profile-card-header-icon">
                <User size={19} />
              </div>

            </div>

            <div className="my-profile-details">

              <div className="my-profile-detail">

                <div className="my-profile-detail-icon">
                  <User size={17} />
                </div>

                <div>
                  <span>
                    Full Name
                  </span>

                  <strong>
                    {userName}
                  </strong>
                </div>

              </div>

              <div className="my-profile-detail">

                <div className="my-profile-detail-icon">
                  <Mail size={17} />
                </div>

                <div>
                  <span>
                    Email Address
                  </span>

                  <strong>
                    {userEmail}
                  </strong>
                </div>

              </div>

              <div className="my-profile-detail">

                <div className="my-profile-detail-icon">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <span>
                    Account Role
                  </span>

                  <strong>
                    {roleLabel}
                  </strong>
                </div>

              </div>

              <div className="my-profile-detail">

                <div className="my-profile-detail-icon">
                  <CalendarDays size={17} />
                </div>

                <div>
                  <span>
                    Account Status
                  </span>

                  <strong className="my-profile-active">
                    Active
                  </strong>
                </div>

              </div>

            </div>

          </section>

          {/* ROLE INFORMATION */}

          <section className="my-profile-role-card">

            <div className="my-profile-role-icon">
              <ShieldCheck size={21} />
            </div>

            <div>

              <span>
                CURRENT ACCESS
              </span>

              <h3>
                {roleLabel}
              </h3>

              <p>
                {userRole === "Store Manager"
                  ? "You can manage your assigned store products, inventory, and incoming orders."
                  : userRole === "Admin"
                    ? "You have administrative access to manage the GreenBasket platform."
                    : "You can browse products, manage your cart, place orders, and track your purchases."}
              </p>

            </div>

          </section>

        </div>

      </div>
    </div>
  );
}

export default MyProfile;