"use client";

import { Suspense, useState, useEffect, useCallback, useTransition } from "react";
import {
  Users,
  Search,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Phone,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { AdminAppSidebar } from "@/components/admin-app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  getUsersAdminAction,
  createUserAdminAction,
  updateUserAdminAction,
  deleteUserAdminAction,
  toggleUserRoleAction,
} from "@/actions/user-actions";

function AdminUsersContent() {
  const [data, setData] = useState({ users: [], total: 0, totalPages: 1, page: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [isPending, startTransition] = useTransition();

  const [editUser, setEditUser] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    role: "user",
  });

  const loadUsers = useCallback(() => {
    startTransition(async () => {
      const res = await getUsersAdminAction({
        page,
        limit: 10,
        search,
        role,
      });
      if (res.success) {
        setData({
          users: res.users,
          total: res.total,
          totalPages: res.totalPages,
          page: res.page,
        });
      }
    });
  }, [page, search, role]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleOpenCreate = () => {
    setFormData({
      name: "",
      phone: "",
      role: "user",
    });
    setMessage({ type: "", text: "" });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditUser(user);
    setFormData({
      name: user.name || "",
      phone: user.phone || "",
      role: user.role || "user",
    });
    setMessage({ type: "", text: "" });
  };

  const handleSaveCreate = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setMessage({ type: "", text: "" });

    const res = await createUserAdminAction(formData);
    setActionLoading(false);

    if (res.success) {
      setIsCreateOpen(false);
      loadUsers();
    } else {
      setMessage({ type: "error", text: res.error || "Failed to create user" });
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    setActionLoading(true);
    setMessage({ type: "", text: "" });

    const res = await updateUserAdminAction(editUser.id, formData);
    setActionLoading(false);

    if (res.success) {
      setEditUser(null);
      loadUsers();
    } else {
      setMessage({ type: "error", text: res.error || "Failed to update user" });
    }
  };

  const handleToggleRole = async (user) => {
    if (!confirm(`Are you sure you want to change ${user.name}'s role to ${user.role === "admin" ? "user" : "admin"}?`)) {
      return;
    }
    setActionLoading(true);
    const res = await toggleUserRoleAction(user.id);
    setActionLoading(false);

    if (res.success) {
      loadUsers();
    } else {
      alert(res.error || "Failed to toggle role");
    }
  };

  const handleDeleteUser = async (user) => {
    if (!confirm(`Are you sure you want to permanently delete user "${user.name}" (${user.phone})? This will also remove their active sessions.`)) {
      return;
    }
    setActionLoading(true);
    const res = await deleteUserAdminAction(user.id);
    setActionLoading(false);

    if (res.success) {
      loadUsers();
    } else {
      alert(res.error || "Failed to delete user");
    }
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <AdminAppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>User Management</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Button
            onClick={handleOpenCreate}
            size="sm"
            className="rounded-xl text-xs font-semibold gap-1.5 shadow-xs"
          >
            <Plus className="size-4" />
            <span>Add User</span>
          </Button>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or phone..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9 h-10 rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant={role === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setRole("all");
                  setPage(1);
                }}
                className="rounded-xl text-xs h-9"
              >
                All Users ({data.total})
              </Button>
              <Button
                variant={role === "admin" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setRole("admin");
                  setPage(1);
                }}
                className="rounded-xl text-xs h-9"
              >
                Admins
              </Button>
              <Button
                variant={role === "user" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setRole("user");
                  setPage(1);
                }}
                className="rounded-xl text-xs h-9"
              >
                Regular
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                  <tr>
                    <th className="p-3.5 pl-4">User</th>
                    <th className="p-3.5">Mobile Number</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Registered</th>
                    <th className="p-3.5 text-right pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isPending ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="size-4 animate-spin" />
                          <span>Loading users...</span>
                        </div>
                      </td>
                    </tr>
                  ) : data.users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        No users found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    data.users.map((user) => (
                      <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3.5 pl-4 font-medium text-foreground">
                          <div className="flex items-center gap-2.5">
                            <div className="size-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-foreground truncate max-w-[160px]">
                              {user.name}
                            </span>
                          </div>
                        </td>
                        <td className="p-3.5 text-muted-foreground">
                          <div className="flex items-center gap-1.5 font-mono">
                            <Phone className="size-3 text-muted-foreground" />
                            <span>+91 {user.phone}</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          {user.role === "admin" ? (
                            <Badge className="bg-purple-600/15 text-purple-700 dark:text-purple-400 border-purple-600/30 gap-1 text-[10px] font-bold">
                              <ShieldCheck className="size-3" /> Admin
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground gap-1 text-[10px]">
                              <UserCheck className="size-3" /> Citizen
                            </Badge>
                          )}
                        </td>
                        <td className="p-3.5 text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="size-3 text-muted-foreground" />
                            <span>{new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-right pr-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleRole(user)}
                              disabled={actionLoading}
                              title={user.role === "admin" ? "Demote to Citizen" : "Promote to Admin"}
                              className="h-8 px-2 text-[11px] rounded-lg"
                            >
                              {user.role === "admin" ? (
                                <>
                                  <ShieldAlert className="size-3 mr-1 text-amber-600" />
                                  <span>Make User</span>
                                </>
                              ) : (
                                <>
                                  <Shield className="size-3 mr-1 text-purple-600" />
                                  <span>Make Admin</span>
                                </>
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleOpenEdit(user)}
                              disabled={actionLoading}
                              className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDeleteUser(user)}
                              disabled={actionLoading}
                              className="h-8 w-8 rounded-lg text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border p-3.5 text-xs text-muted-foreground">
                <div>
                  Page {data.page} of {data.totalPages} ({data.total} total users)
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1 || isPending}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 rounded-lg px-2"
                  >
                    <ChevronLeft className="size-3.5 mr-1" /> Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= data.totalPages || isPending}
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    className="h-8 rounded-lg px-2"
                  >
                    Next <ChevronRight className="size-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <SheetContent side="right" className="w-full sm:max-w-md p-6">
            <SheetHeader className="p-0 text-left space-y-1 mb-4">
              <SheetTitle className="text-base font-bold text-foreground">
                Create New User
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Add a new citizen or administrator to the portal.
              </SheetDescription>
            </SheetHeader>

            {message.text && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-2.5 text-xs text-destructive border border-destructive/20 mb-4">
                <AlertCircle className="size-4 shrink-0" />
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Full Name
                </label>
                <Input
                  placeholder="e.g. Ramesh Patel"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-10 rounded-xl text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Mobile Number (10 Digits)
                </label>
                <div className="flex rounded-xl border border-input bg-background shadow-xs overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                  <span className="flex items-center px-3 text-xs font-semibold text-muted-foreground bg-muted/40 border-r border-border">
                    +91
                  </span>
                  <Input
                    type="tel"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    maxLength={10}
                    className="border-0 shadow-none focus-visible:ring-0 text-xs h-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  User Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: "user" })}
                    className={`rounded-xl p-3 border text-left text-xs transition-colors ${
                      formData.role === "user"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border bg-card text-muted-foreground hover:bg-muted/30"
                    }`}
                  >
                    <div className="font-bold">Citizen (User)</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Standard access to portal</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: "admin" })}
                    className={`rounded-xl p-3 border text-left text-xs transition-colors ${
                      formData.role === "admin"
                        ? "border-purple-600 bg-purple-500/10 text-purple-700 dark:text-purple-400 font-semibold"
                        : "border-border bg-card text-muted-foreground hover:bg-muted/30"
                    }`}
                  >
                    <div className="font-bold">Admin</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Full control & approvals</div>
                  </button>
                </div>
              </div>

              <SheetFooter className="p-0 pt-4 mt-6 border-t flex flex-row gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-xl text-xs h-10"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading || formData.phone.length < 10}
                  className="rounded-xl text-xs h-10 font-bold"
                >
                  {actionLoading ? <Loader2 className="size-4 animate-spin mr-1" /> : null}
                  Create User
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>

        <Sheet open={Boolean(editUser)} onOpenChange={(open) => !open && setEditUser(null)}>
          <SheetContent side="right" className="w-full sm:max-w-md p-6">
            <SheetHeader className="p-0 text-left space-y-1 mb-4">
              <SheetTitle className="text-base font-bold text-foreground">
                Edit User
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Modify user details or role permissions.
              </SheetDescription>
            </SheetHeader>

            {message.text && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-2.5 text-xs text-destructive border border-destructive/20 mb-4">
                <AlertCircle className="size-4 shrink-0" />
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Full Name
                </label>
                <Input
                  placeholder="Full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-10 rounded-xl text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Mobile Number (10 Digits)
                </label>
                <div className="flex rounded-xl border border-input bg-background shadow-xs overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                  <span className="flex items-center px-3 text-xs font-semibold text-muted-foreground bg-muted/40 border-r border-border">
                    +91
                  </span>
                  <Input
                    type="tel"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    maxLength={10}
                    className="border-0 shadow-none focus-visible:ring-0 text-xs h-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  User Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: "user" })}
                    className={`rounded-xl p-3 border text-left text-xs transition-colors ${
                      formData.role === "user"
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border bg-card text-muted-foreground hover:bg-muted/30"
                    }`}
                  >
                    <div className="font-bold">Citizen (User)</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Standard access</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: "admin" })}
                    className={`rounded-xl p-3 border text-left text-xs transition-colors ${
                      formData.role === "admin"
                        ? "border-purple-600 bg-purple-500/10 text-purple-700 dark:text-purple-400 font-semibold"
                        : "border-border bg-card text-muted-foreground hover:bg-muted/30"
                    }`}
                  >
                    <div className="font-bold">Admin</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Full control</div>
                  </button>
                </div>
              </div>

              <SheetFooter className="p-0 pt-4 mt-6 border-t flex flex-row gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditUser(null)}
                  className="rounded-xl text-xs h-10"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading || formData.phone.length < 10}
                  className="rounded-xl text-xs h-10 font-bold"
                >
                  {actionLoading ? <Loader2 className="size-4 animate-spin mr-1" /> : null}
                  Update User
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-xs text-muted-foreground">
          Loading user management...
        </div>
      }
    >
      <AdminUsersContent />
    </Suspense>
  );
}
