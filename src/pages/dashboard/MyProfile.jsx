import {
  CalendarDays,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

function MyProfile() {
  const { user } = useAuth();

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
        </div>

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
                    <img
                      src={user.photoURL}
                      alt={userName}
                    />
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