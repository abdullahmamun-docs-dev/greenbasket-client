import {
  Banknote,
  CreditCard,
  Eye,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";
import { useQuery } from "@tanstack/react-query";

import { getAdminTransactions } from "../../services/adminService";
import { useAuth } from "../../hooks/useAuth";

function AdminTransactions() {
  const { token } = useAuth();

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "admin-transactions",
      token,
    ],

    queryFn: () =>
      getAdminTransactions(token),

    enabled: Boolean(token),
  });

  const transactions = useMemo(
    () => data?.transactions || [],
    [data?.transactions]
  );

  const summary =
    data?.summary || {
      totalTransactions: 0,
      paidTransactions: 0,
      unpaidTransactions: 0,
      totalRevenue: 0,
    };

  // =========================================
  // FILTER
  // =========================================

  const filteredTransactions =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return transactions.filter(
        (transaction) => {
          const matchesSearch =
            !search ||
            transaction.transactionId
              ?.toLowerCase()
              .includes(search) ||
            transaction.orderId
              ?.toLowerCase()
              .includes(search) ||
            transaction.customer?.name
              ?.toLowerCase()
              .includes(search) ||
            transaction.customer?.email
              ?.toLowerCase()
              .includes(search);

          const matchesStatus =
            statusFilter === "all" ||
            transaction.paymentStatus ===
            statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      transactions,
      searchTerm,
      statusFilter,
    ]);

  // =========================================
  // FORMAT
  // =========================================

  const formatAmount = (amount) =>
    `৳${Number(amount || 0).toLocaleString(
      "en-BD",
      {
        minimumFractionDigits: 2,
      }
    )}`;

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString(
      "en-BD",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  const getPaymentMethodLabel = (
    method
  ) => {
    if (method === "stripe") {
      return "Stripe";
    }

    if (method === "cod") {
      return "Cash on Delivery";
    }

    return method || "Unknown";
  };

  return (
    <div className="dashboard-page admin-transactions-page">
      {/* =========================================
          HEADER
      ========================================= */}

      <div className="dashboard-page-header">
        <span className="dashboard-eyebrow">
          PAYMENT MANAGEMENT
        </span>

        <h1>Transactions</h1>

        <p>
          Monitor customer payments,
          transaction records and
          platform revenue.
        </p>
      </div>

      {/* =========================================
          SUMMARY
      ========================================= */}

      <div className="admin-transaction-stat-grid">
        <div className="admin-transaction-stat-card">
          <div className="admin-transaction-stat-icon">
            <ShoppingBag size={20} />
          </div>

          <div>
            <span>
              Total Transactions
            </span>

            <strong>
              {
                summary.totalTransactions
              }
            </strong>
          </div>
        </div>

        <div className="admin-transaction-stat-card">
          <div className="admin-transaction-stat-icon">
            <CreditCard size={20} />
          </div>

          <div>
            <span>
              Paid Transactions
            </span>

            <strong>
              {
                summary.paidTransactions
              }
            </strong>
          </div>
        </div>

        <div className="admin-transaction-stat-card">
          <div className="admin-transaction-stat-icon">
            <Wallet size={20} />
          </div>

          <div>
            <span>
              Unpaid Transactions
            </span>

            <strong>
              {
                summary.unpaidTransactions
              }
            </strong>
          </div>
        </div>

        <div className="admin-transaction-stat-card">
          <div className="admin-transaction-stat-icon">
            <Banknote size={20} />
          </div>

          <div>
            <span>
              Paid Revenue
            </span>

            <strong>
              {formatAmount(
                summary.totalRevenue
              )}
            </strong>
          </div>
        </div>
      </div>

      {/* =========================================
          TOOLBAR
      ========================================= */}

      <div className="admin-transaction-toolbar">
        <div className="admin-transaction-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search transaction, order, customer..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
          />
        </div>

        <div className="admin-transaction-actions">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >
            <option value="all">
              All Payments
            </option>

            <option value="paid">
              Paid
            </option>

            <option value="unpaid">
              Unpaid
            </option>

            <option value="failed">
              Failed
            </option>

            <option value="cancelled">
              Cancelled
            </option>
          </select>

          <button
            type="button"
            className="dashboard-secondary-button"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              size={17}
              className={
                isFetching
                  ? "spin"
                  : ""
              }
            />

            Refresh
          </button>
        </div>
      </div>

      {/* =========================================
          LOADING
      ========================================= */}

      {isLoading ? (
        <div className="admin-transaction-state">
          <RefreshCw
            size={28}
            className="spin"
          />

          <h3>
            Loading transactions...
          </h3>

          <p>
            Please wait while we load
            payment records.
          </p>
        </div>
      ) : error ? (
        /* =========================================
           ERROR
        ========================================= */

        <div className="admin-transaction-state error">
          <h3>
            Unable to load transactions
          </h3>

          <p>
            {error.response?.data
              ?.message ||
              "Failed to load transactions"}
          </p>

          <button
            type="button"
            className="dashboard-primary-button"
            onClick={() => refetch()}
          >
            Try Again
          </button>
        </div>
      ) : filteredTransactions.length ===
        0 ? (
        /* =========================================
           EMPTY
        ========================================= */

        <div className="admin-transaction-state">
          <CreditCard size={34} />

          <h3>
            No transactions found
          </h3>

          <p>
            No payment records match
            your current filters.
          </p>
        </div>
      ) : (
        /* =========================================
           TABLE
        ========================================= */

        <div className="admin-transaction-table-wrapper">
          <table className="admin-transaction-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>View</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map(
                (transaction) => (
                  <tr
                    key={
                      transaction._id
                    }
                  >
                    <td>
                      <div className="admin-transaction-id">
                        <CreditCard
                          size={16}
                        />

                        <span>
                          {transaction
                            .transactionId ||
                            "Pending"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="admin-order-id">
                        #
                        {transaction.orderId.slice(
                          -8
                        )}
                      </span>
                    </td>

                    <td>
                      <div className="admin-transaction-customer">
                        <strong>
                          {
                            transaction
                              .customer
                              ?.name
                          }
                        </strong>

                        <span>
                          {
                            transaction
                              .customer
                              ?.email
                          }
                        </span>
                      </div>
                    </td>

                    <td>
                      <strong>
                        {formatAmount(
                          transaction.amount
                        )}
                      </strong>
                    </td>

                    <td>
                      <span className="admin-payment-method">
                        {
                          getPaymentMethodLabel(
                            transaction.paymentMethod
                          )
                        }
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-payment-status ${transaction.paymentStatus}`}
                      >
                        {
                          transaction.paymentStatus
                        }
                      </span>
                    </td>

                    <td>
                      <span className="admin-transaction-date">
                        {formatDate(
                          transaction.paidAt ||
                          transaction.createdAt
                        )}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-transaction-view-button"
                        title="View order"
                        onClick={() =>
                          window.open(
                            `/dashboard/orders/${transaction.orderId}`,
                            "_self"
                          )
                        }
                      >
                        <Eye
                          size={16}
                        />
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* =========================================
          FOOTER
      ========================================= */}

      <div className="admin-transaction-footer">
        Showing{" "}
        <strong>
          {
            filteredTransactions.length
          }
        </strong>{" "}
        of{" "}
        <strong>
          {transactions.length}
        </strong>{" "}
        transactions
      </div>
    </div>
  );
}

export default AdminTransactions;