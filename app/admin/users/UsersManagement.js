
"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalType, setModalType] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchUsers() {
    try {
      const response = await fetch("/api/admin/users", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load users.");
      }

      setUsers(result.users || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, []);

  async function updateUser(action, value) {
    if (!selectedUser) return;

    setSaving(true);

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          action,
          value,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update user.");
      }

      setModalType("");
      setSelectedUser(null);
      await fetchUsers();
    } catch (err) {
      setError(err.message || "Unable to update user.");
    } finally {
      setSaving(false);
    }
  }

  const q = query.trim().toLowerCase();

  const list = users.filter((user) => {
    const matchesQuery =
      !q ||
      `${user.name} ${user.email}`.toLowerCase().includes(q);

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "all" ||
      user.status === statusFilter;

    return matchesQuery && matchesRole && matchesStatus;
  });

  const totalAdmins = users.filter(
    (user) => user.role === "admin"
  ).length;

  const totalCustomers = users.filter(
    (user) => user.role !== "admin"
  ).length;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>User Management</h1>
          <p>
            Manage user accounts, administrator roles, and account status.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card card-pad">
          <p className="muted text-sm">Total Users</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {users.length}
          </h2>
        </div>

        <div className="card card-pad">
          <p className="muted text-sm">Administrators</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {totalAdmins}
          </h2>
        </div>

        <div className="card card-pad">
          <p className="muted text-sm">Customers</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {totalCustomers}
          </h2>
        </div>
      </div>

      <div className="card table-card mt-5">
        <div className="tools">
          <div className="input-icon">
            <Icon name="search" />
            <input
              className="input"
              type="search"
              placeholder="Search users..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="input"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">Customer</option>
          </select>

          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <span className="count-label">
            {list.length} user{list.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="muted py-8 text-center">
                    Loading users...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan={6} className="muted py-8 text-center">
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && list.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted py-8 text-center">
                    No users found.
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                list.map((user) => (
                  <tr key={user.id}>
                    <td className="font-medium">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="badge">
                        {user.role === "admin" ? "Admin" : "Customer"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={
                          user.status === "Active"
                            ? "badge badge-green"
                            : "badge badge-red"
                        }
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="muted">
                      {new Date(user.joined).toLocaleDateString("id-ID")}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setModalType("role");
                          }}
                        >
                          Edit Role
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setModalType("status");
                          }}
                        >
                          Edit Status
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-md card-pad">
            <h2 className="text-lg font-semibold">
              {modalType === "role" ? "Change User Role" : "Change Account Status"}
            </h2>

            <p className="muted mt-2 text-sm">
              {selectedUser.name} ({selectedUser.email})
            </p>

            {modalType === "role" ? (
              <label className="mt-5 block text-sm">
                Select Role
                <select
                  id="user-role"
                  className="input mt-2"
                  defaultValue={selectedUser.role}
                >
                  <option value="user">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            ) : (
              <label className="mt-5 block text-sm">
                Select Status
                <select
                  id="user-status"
                  className="input mt-2"
                  defaultValue={selectedUser.status}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="btn"
                disabled={saving}
                onClick={() => {
                  setModalType("");
                  setSelectedUser(null);
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn btn-primary"
                disabled={saving}
                onClick={() => {
                  const value =
                    document.getElementById(
                      modalType === "role" ? "user-role" : "user-status"
                    ).value;

                  updateUser(modalType, value);
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
