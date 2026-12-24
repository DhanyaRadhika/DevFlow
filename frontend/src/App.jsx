import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Bug,
  Users,
  Bell,
  History,
  Search,
  Plus,
  Menu,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  Pencil,
  Trash2,
  X,
  LogOut,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import "./App.css";
import LandingPage from "./LandingPage";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const emptyProject = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
  status: "PLANNED",
};

const emptyTask = {
  title: "",
  description: "",
  projectId: "",
  assignedUserId: "",
  priority: "MEDIUM",
  status: "TODO",
  dueDate: "",
};

const emptyBug = {
  title: "",
  description: "",
  projectId: "",
  reporterId: "",
  assignedDeveloperId: "",
  severity: "MEDIUM",
  status: "OPEN",
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("devflow_token")),
  );
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("devflow_user") || "null");
    } catch {
      return null;
    }
  });
  const [authMode, setAuthMode] = useState(() =>
    window.location.hash === "#register" ? "register" : "login",
  );
  const [showLanding, setShowLanding] = useState(
    () => !["#login", "#register"].includes(window.location.hash),
  );
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "DEVELOPER",
  });
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [dashboardData, setDashboardData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvalLoadingId, setApprovalLoadingId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);

  const [showUserForm, setShowUserForm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "DEVELOPER",
  });
  const [userError, setUserError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Keep the landing, login and registration screens in browser history.
  useEffect(() => {
    const syncScreenWithUrl = () => {
      const hash = window.location.hash;

      if (hash === "#login") {
        setAuthMode("login");
        setShowLanding(false);
      } else if (hash === "#register") {
        setAuthMode("register");
        setShowLanding(false);
      } else {
        setShowLanding(true);
        setAuthError("");
      }
    };

    window.addEventListener("popstate", syncScreenWithUrl);
    window.addEventListener("hashchange", syncScreenWithUrl);

    return () => {
      window.removeEventListener("popstate", syncScreenWithUrl);
      window.removeEventListener("hashchange", syncScreenWithUrl);
    };
  }, []);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Frontend role-based workspace visibility.
  const userRole = (currentUser?.role || "DEVELOPER").toUpperCase();
  const isAdmin = userRole === "ADMIN";
  const isTeamLead = userRole === "TEAM_LEAD";
  const isDeveloper = userRole === "DEVELOPER";
  const isTester = userRole === "TESTER";
  const isAssignedRole = isDeveloper || isTester;
  const canManageWorkspace = isAdmin || isTeamLead;
  const canManageMembers = isAdmin;
  const canManageProjects = isAdmin || isTeamLead;
  const canManageTasks = isAdmin || isTeamLead;
  const canViewBugs = isAdmin || isTeamLead || isTester;
  const canReportBugs = canViewBugs;
  const assignedTasks = tasks.filter(
    (task) =>
      String(task.assignedUser?.id ?? "") === String(currentUser?.id ?? ""),
  );

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState(emptyProject);
  const [formError, setFormError] = useState("");

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [taskError, setTaskError] = useState("");

  const [showBugForm, setShowBugForm] = useState(false);
  const [editingBugId, setEditingBugId] = useState(null);
  const [bugForm, setBugForm] = useState(emptyBug);
  const [bugError, setBugError] = useState("");

  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use((config) => {
      const token = localStorage.getItem("devflow_token");
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (err) => {
        const requestUrl = err.config?.url || "";
        if (
          err.response?.status === 401 &&
          !requestUrl.includes("/auth/login")
        ) {
          localStorage.removeItem("devflow_token");
          localStorage.removeItem("devflow_user");
          setCurrentUser(null);
          setIsAuthenticated(false);
        }
        return Promise.reject(err);
      },
    );

    if (isAuthenticated) {
      loadAllData();
    } else {
      setLoading(false);
    }

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [isAuthenticated]);

  const loadAllData = async () => {
    const role = (currentUser?.role || "DEVELOPER").toUpperCase();
    const requests = [
      fetchDashboard(),
      fetchTasks(),
      fetchNotifications(),
      fetchUnreadCount(),
    ];

    // Only roles that use project and bug workspaces load those resources.
    if (role === "ADMIN" || role === "TEAM_LEAD" || role === "TESTER") {
      requests.push(fetchProjects(), fetchBugs());
    }

    // Team Leads may view members; only Admins can manage them.
    if (role === "ADMIN" || role === "TEAM_LEAD") {
      requests.push(fetchUsers());
    }

    // Every authenticated role loads its own personal activity history.
    requests.push(fetchActivities());

    // Only Admins can review pending registration requests.
    if (role === "ADMIN") {
      requests.push(fetchPendingUsers());
    }

    await Promise.all(requests);
    setLoading(false);
  };

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setDashboardData(response.data);
    } catch (err) {
      console.error("Dashboard error:", err);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (err) {
      console.error("Projects error:", err);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`);
      setTasks(response.data);
    } catch (err) {
      console.error("Tasks error:", err);
    }
  };

  const fetchBugs = async () => {
    try {
      const response = await axios.get(`${API}/bugs`);
      setBugs(response.data);
    } catch (err) {
      console.error("Bugs error:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API}/users`);
      const loadedUsers = Array.isArray(response.data) ? response.data : [];
      setUsers(
        loadedUsers.filter(
          (user) => !user.approvalStatus || user.approvalStatus === "APPROVED",
        ),
      );
    } catch (err) {
      console.error("Users error:", err);
    }
  };

  const fetchPendingUsers = async () => {
    try {
      const response = await axios.get(`${API}/admin/users/pending`);
      setPendingUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Pending registration requests error:", err);
      showToast(
        err.response?.data?.message ||
          "Unable to load pending registration requests.",
        "error",
      );
    }
  };

  const reviewRegistration = async (userId, decision) => {
    const action = decision === "approve" ? "approve" : "reject";
    try {
      setApprovalLoadingId(userId);
      const response = await axios.put(
        `${API}/admin/users/${userId}/${action}`,
      );
      setPendingUsers((previous) =>
        previous.filter((user) => user.id !== userId),
      );
      if (decision === "approve") {
        await fetchUsers();
      }
      showToast(
        response.data?.message ||
          (decision === "approve"
            ? "Registration approved."
            : "Registration rejected."),
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || `Unable to ${action} registration.`,
        "error",
      );
    } finally {
      setApprovalLoadingId(null);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${API}/notifications`);
      setNotifications(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Notifications error:", err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get(`${API}/notifications/unread-count`);
      setUnreadCount(Number(response.data?.unreadCount || 0));
    } catch (err) {
      console.error("Unread notification count error:", err);
    }
  };

  const fetchActivities = async () => {
    try {
      setActivityLoading(true);
      const response = await axios.get(`${API}/activities`);
      setActivities(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Activity history error:", err);
      showToast(
        err.response?.data?.message || "Unable to load activity history.",
        "error",
      );
    } finally {
      setActivityLoading(false);
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      await axios.patch(`${API}/notifications/${notificationId}/read`);
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notificationId ? { ...item, read: true } : item,
        ),
      );
      await fetchUnreadCount();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Unable to update notification.",
        "error",
      );
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await axios.patch(`${API}/notifications/read-all`);
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true })),
      );
      setUnreadCount(0);
      showToast("All notifications marked as read.");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Unable to mark notifications as read.",
        "error",
      );
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");

    const email = authForm.email.trim().toLowerCase();
    if (authMode === "register" && authForm.name.trim().length < 2) {
      setAuthError("Name must contain at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAuthError("Enter a valid email address.");
      return;
    }
    if (authForm.password.length < (authMode === "register" ? 8 : 1)) {
      setAuthError(
        authMode === "register"
          ? "Password must contain at least 8 characters."
          : "Enter your password.",
      );
      return;
    }

    try {
      setAuthLoading(true);
      if (authMode === "register") {
        const response = await axios.post(`${API}/auth/register`, {
          name: authForm.name.trim(),
          email,
          password: authForm.password,
          role: authForm.role,
        });

        // Registration creates a PENDING account; it must not authenticate the user.
        setAuthMessage(
          response.data?.message ||
            "Registration submitted. Your account is waiting for Admin approval.",
        );
        setAuthForm({ name: "", email, password: "", role: "DEVELOPER" });
        window.history.pushState({}, "", "#login");
        setAuthMode("login");
        setShowLanding(false);
        return;
      }

      const response = await axios.post(`${API}/auth/login`, {
        email,
        password: authForm.password,
      });
      const user = {
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
      };

      localStorage.setItem("devflow_token", response.data.token);
      localStorage.setItem("devflow_user", JSON.stringify(user));
      setCurrentUser(user);
      setAuthForm({ name: "", email: "", password: "", role: "DEVELOPER" });
      setIsAuthenticated(true);
      setAuthError("");
      setAuthMessage("");
    } catch (err) {
      setAuthError(
        err.response?.data?.message ||
          err.response?.data?.email ||
          err.response?.data?.password ||
          (authMode === "register"
            ? "Unable to create your account."
            : "Invalid email or password."),
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const openChangePassword = () => {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordError("");
    setShowChangePassword(true);
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setPasswordError("Please fill in all password fields.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }
    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordError(
        "New password must be different from the current password.",
      );
      return;
    }

    try {
      setChangingPassword(true);
      const response = await axios.put(`${API}/auth/change-password`, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setShowChangePassword(false);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      showToast(response.data || "Password changed successfully.");
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string"
            ? err.response.data
            : "Unable to change password. Please check your current password."),
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("devflow_token");
    localStorage.removeItem("devflow_user");
    setCurrentUser(null);
    setDashboardData(null);
    setProjects([]);
    setTasks([]);
    setBugs([]);
    setUsers([]);
    setPendingUsers([]);
    setNotifications([]);
    setUnreadCount(0);
    setActivities([]);
    setShowNotifications(false);
    setSearchQuery("");
    setIsAuthenticated(false);
    setAuthMode("login");
  };

  const requestDelete = (type, id) => setConfirmDialog({ type, id });

  const confirmDelete = async () => {
    if (!confirmDialog) return;
    const { type, id } = confirmDialog;
    setConfirmDialog(null);
    try {
      if (type === "project") {
        await axios.delete(`${API}/projects/${id}`);
        await fetchProjects();
        await fetchDashboard();
      } else if (type === "task") {
        await axios.delete(`${API}/tasks/${id}`);
        await fetchTasks();
        await fetchDashboard();
      } else if (type === "bug") {
        await axios.delete(`${API}/bugs/${id}`);
        await fetchBugs();
        await fetchDashboard();
      } else if (type === "user") {
        if (String(id) === String(currentUser?.id)) {
          showToast(
            "You cannot delete your own account while signed in.",
            "error",
          );
          return;
        }
        await axios.delete(`${API}/users/${id}`);
        await fetchUsers();
      }
      showToast(
        `${type[0].toUpperCase()}${type.slice(1)} deleted successfully.`,
      );
    } catch (err) {
      const message =
        err.response?.data?.message || `Unable to delete ${type}.`;
      showToast(message, "error");
    }
  };

  // TEAM FUNCTIONS
  const openCreateUser = () => {
    setUserForm({ name: "", email: "", password: "", role: "DEVELOPER" });
    setUserError("");
    setShowUserForm(true);
  };

  const saveUser = async (event) => {
    event.preventDefault();
    setUserError("");

    const name = userForm.name.trim();
    const email = userForm.email.trim().toLowerCase();

    if (name.length < 2) {
      setUserError("Name must contain at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setUserError("Enter a valid email address.");
      return;
    }
    if (users.some((user) => (user.email || "").toLowerCase() === email)) {
      setUserError("A team member with this email already exists.");
      return;
    }

    try {
      setSaving(true);
      if (userForm.password.length < 8) {
        setUserError("Password must contain at least 8 characters.");
        return;
      }

      await axios.post(`${API}/users`, { ...userForm, name, email });
      setShowUserForm(false);
      setUserForm({ name: "", email: "", password: "", role: "DEVELOPER" });
      await fetchUsers();
      showToast("Team member added successfully.");
    } catch (err) {
      setUserError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to add team member. Check the details and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // PROJECT FUNCTIONS
  const openCreateProject = () => {
    setEditingProjectId(null);
    setProjectForm(emptyProject);
    setFormError("");
    setShowProjectForm(true);
  };

  const openEditProject = (project) => {
    setEditingProjectId(project.id);
    setProjectForm({
      name: project.name || "",
      description: project.description || "",
      startDate: project.startDate || "",
      endDate: project.endDate || "",
      status: project.status || "PLANNED",
    });
    setFormError("");
    setShowProjectForm(true);
  };

  const saveProject = async (event) => {
    event.preventDefault();
    setFormError("");

    const name = projectForm.name.trim();
    if (name.length < 3) {
      setFormError("Project name must contain at least 3 characters.");
      return;
    }
    if (
      projectForm.startDate &&
      projectForm.endDate &&
      projectForm.endDate < projectForm.startDate
    ) {
      setFormError("End date cannot be earlier than the start date.");
      return;
    }

    const payload = {
      ...projectForm,
      name,
      description: projectForm.description.trim(),
    };
    try {
      setSaving(true);
      if (editingProjectId) {
        await axios.put(`${API}/projects/${editingProjectId}`, payload);
      } else {
        await axios.post(`${API}/projects`, payload);
      }

      setShowProjectForm(false);
      await fetchProjects();
      await fetchDashboard();
      showToast(
        editingProjectId
          ? "Project updated successfully."
          : "Project created successfully.",
      );
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = (id) => requestDelete("project", id);

  // TASK FUNCTIONS
  const openCreateTask = () => {
    setEditingTaskId(null);
    setTaskForm(emptyTask);
    setTaskError("");
    setShowTaskForm(true);
  };

  const openEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title || "",
      description: task.description || "",
      projectId: String(task.project?.id || ""),
      assignedUserId: String(task.assignedUser?.id || ""),
      priority: task.priority || "MEDIUM",
      status: task.status || "TODO",
      dueDate: task.dueDate || "",
    });
    setTaskError("");
    setShowTaskForm(true);
  };

  const saveTask = async (event) => {
    event.preventDefault();
    setTaskError("");

    const title = taskForm.title.trim();
    if (title.length < 3) {
      setTaskError("Task title must contain at least 3 characters.");
      return;
    }
    if (!taskForm.projectId) {
      setTaskError("Please select a project.");
      return;
    }

    const payload = {
      title,
      description: taskForm.description.trim(),
      project: { id: Number(taskForm.projectId) },
      assignedUser: taskForm.assignedUserId
        ? { id: Number(taskForm.assignedUserId) }
        : null,
      priority: taskForm.priority,
      status: taskForm.status,
      dueDate: taskForm.dueDate || null,
    };

    try {
      setSaving(true);
      if (editingTaskId) {
        await axios.put(`${API}/tasks/${editingTaskId}`, payload);
      } else {
        await axios.post(`${API}/tasks`, payload);
      }
      setShowTaskForm(false);
      await fetchTasks();
      await fetchDashboard();
      showToast(
        editingTaskId
          ? "Task updated successfully."
          : "Task created successfully.",
      );
    } catch (err) {
      setTaskError(err.response?.data?.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  };

  const updateTaskStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/tasks/${id}/status?status=${status}`);
      await fetchTasks();
      await fetchDashboard();
      showToast("Task status updated.");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Unable to update task status.",
        "error",
      );
    }
  };

  const deleteTask = (id) => requestDelete("task", id);

  // BUG FUNCTIONS
  const openCreateBug = () => {
    setEditingBugId(null);
    setBugForm({
      ...emptyBug,
      reporterId: currentUser?.id ? String(currentUser.id) : "",
    });
    setBugError("");
    setShowBugForm(true);
  };

  const openEditBug = (bug) => {
    setEditingBugId(bug.id);
    setBugForm({
      title: bug.title || "",
      description: bug.description || "",
      projectId: String(bug.project?.id || ""),
      reporterId: String(bug.reporter?.id || ""),
      assignedDeveloperId: String(bug.assignedDeveloper?.id || ""),
      severity: bug.severity || "MEDIUM",
      status: bug.status || "OPEN",
    });
    setBugError("");
    setShowBugForm(true);
  };

  const saveBug = async (event) => {
    event.preventDefault();
    setBugError("");

    const title = bugForm.title.trim();
    if (title.length < 3) {
      setBugError("Bug title must contain at least 3 characters.");
      return;
    }
    if (!bugForm.projectId) {
      setBugError("Please select a project.");
      return;
    }

    if (!bugForm.reporterId) {
      setBugError("Please select a reporter.");
      return;
    }

    const payload = {
      title,
      description: bugForm.description.trim(),
      project: { id: Number(bugForm.projectId) },
      reporter: { id: Number(bugForm.reporterId) },
      assignedDeveloper: bugForm.assignedDeveloperId
        ? { id: Number(bugForm.assignedDeveloperId) }
        : null,
      severity: bugForm.severity,
      status: bugForm.status,
    };

    try {
      setSaving(true);

      if (editingBugId) {
        await axios.put(`${API}/bugs/${editingBugId}`, payload);
      } else {
        await axios.post(`${API}/bugs`, payload);
      }

      setShowBugForm(false);
      await fetchBugs();
      await fetchDashboard();
      showToast(
        editingBugId
          ? "Bug updated successfully."
          : "Bug reported successfully.",
      );
    } catch (err) {
      setBugError(err.response?.data?.message || "Unable to save bug.");
    } finally {
      setSaving(false);
    }
  };

  const updateBugStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/bugs/${id}/status?status=${status}`);
      await fetchBugs();
      await fetchDashboard();
      showToast("Bug status updated.");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Unable to update bug status.",
        "error",
      );
    }
  };

  const deleteBug = (id) => requestDelete("bug", id);

  const allNavigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Projects", icon: FolderKanban },
    { name: "Tasks", icon: ListTodo },
    { name: "Bugs", icon: Bug },
    { name: "Team", icon: Users },
    { name: "Activity History", icon: History },
  ];

  const navigation = allNavigation.filter((item) => {
    if (item.name === "Team") return canManageMembers;
    if (item.name === "Activity History") return true;
    if (item.name === "Projects") return canManageProjects;
    if (item.name === "Bugs") return canViewBugs;
    return true;
  });

  useEffect(() => {
    if (isAuthenticated && activePage === "Team" && !canManageMembers) {
      setActivePage("Dashboard");
    }
    if (isAuthenticated && activePage === "Projects" && !canManageProjects) {
      setActivePage("Dashboard");
    }
    if (isAuthenticated && activePage === "Bugs" && !canViewBugs) {
      setActivePage("Dashboard");
    }
  }, [
    isAuthenticated,
    activePage,
    canManageMembers,
    canManageProjects,
    canViewBugs,
  ]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const refreshNotifications = () => {
      fetchUnreadCount();
      if (showNotifications) fetchNotifications();
    };
    const intervalId = window.setInterval(refreshNotifications, 30000);
    return () => window.clearInterval(intervalId);
  }, [isAuthenticated, showNotifications]);

  useEffect(() => {
    if (isAuthenticated && activePage === "Activity History") {
      fetchActivities();
    }
  }, [isAuthenticated, activePage]);

  const stats = [
    {
      title: "Total Projects",
      value: dashboardData?.totalProjects ?? projects.length,
      description: "All registered projects",
      icon: FolderKanban,
      color: "purple",
    },
    {
      title: "Active Projects",
      value: dashboardData?.activeProjects ?? 0,
      description: "Projects currently active",
      icon: ArrowUpRight,
      color: "blue",
    },
    {
      title: "Total Tasks",
      value: dashboardData?.totalTasks ?? tasks.length,
      description: "Tasks across all projects",
      icon: ListTodo,
      color: "blue",
    },
    {
      title: "Completed Tasks",
      value: dashboardData?.completedTasks ?? 0,
      description: `${dashboardData?.overdueTasks ?? 0} overdue tasks`,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Total Bugs",
      value: dashboardData?.totalBugs ?? bugs.length,
      description: `${dashboardData?.openBugs ?? 0} currently open`,
      icon: Bug,
      color: "red",
    },
    {
      title: "Team Members",
      value: users.length,
      description: "Registered workspace users",
      icon: Users,
      color: "purple",
    },
  ];

  const searchText = searchQuery.trim().toLowerCase();

  const filteredProjects = projects.filter((project) =>
    `${project.name || ""} ${project.description || ""} ${project.status || ""}`
      .toLowerCase()
      .includes(searchText),
  );

  const filteredTasks = tasks.filter((task) =>
    `${task.title || ""} ${task.description || ""} ${task.project?.name || ""} ${task.assignedUser?.name || ""} ${task.priority || ""} ${task.status || ""}`
      .toLowerCase()
      .includes(searchText),
  );

  const filteredBugs = bugs.filter((bug) =>
    `${bug.title || ""} ${bug.description || ""} ${bug.project?.name || ""} ${bug.reporter?.name || ""} ${bug.assignedDeveloper?.name || ""} ${bug.severity || ""} ${bug.status || ""}`
      .toLowerCase()
      .includes(searchText),
  );

  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""} ${user.role || ""}`
      .toLowerCase()
      .includes(searchText),
  );

  const statusClass = (status) => {
    if (
      ["ACTIVE", "IN_PROGRESS", "FIXED", "VERIFIED", "COMPLETED"].includes(
        status,
      )
    ) {
      return "active-status";
    }
    if (status === "ON_HOLD" || status === "REOPENED") return "hold-status";
    if (status === "OPEN") return "priority-high";
    return "planned-status";
  };

  const tableHeader = {
    padding: "14px 12px",
    color: "#73778a",
    fontWeight: 600,
    background: "#f7f7fb",
    borderBottom: "1px solid #ededf2",
    whiteSpace: "nowrap",
  };

  const tableCell = {
    padding: "15px 12px",
    borderBottom: "1px solid #ededf2",
    verticalAlign: "middle",
  };

  const labelStyle = {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    margin: "15px 0 7px",
    color: "#555b70",
  };

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #e2e3eb",
    borderRadius: 7,
    fontFamily: "inherit",
    fontSize: 13,
    background: "#fff",
  };

  const modalOverlay = {
    position: "fixed",
    inset: 0,
    background: "rgba(20,20,40,.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    zIndex: 1000,
  };

  const modalContent = {
    background: "#fff",
    width: "100%",
    maxWidth: 560,
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: 14,
    padding: 26,
  };

  const modalHeader = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  };

  const modalActions = {
    display: "flex",
    justifyContent: "flex-end",
    gap: 15,
    marginTop: 24,
  };

  const errorStyle = {
    color: "#d94b58",
    fontSize: 12,
    marginTop: 12,
  };

  if (!isAuthenticated) {
    if (showLanding) {
      return (
        <LandingPage
          onLogin={() => {
            window.history.pushState({}, "", "#login");
            setAuthMode("login");
            setAuthError("");
            setAuthMessage("");
            setShowLanding(false);
          }}
          onRegister={() => {
            window.history.pushState({}, "", "#register");
            setAuthMode("register");
            setAuthError("");
            setAuthMessage("");
            setShowLanding(false);
          }}
        />
      );
    }

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background:
            "linear-gradient(135deg, #17172f 0%, #29265b 55%, #5144a5 100%)",
          fontFamily: "inherit",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 430,
            background: "#fff",
            borderRadius: 20,
            padding: "38px 34px",
            boxShadow: "0 24px 70px rgba(0,0,0,.28)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 30,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 13,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #6756d9, #4033a4)",
                fontSize: 25,
                fontWeight: 800,
              }}
            >
              D
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 25, color: "#24233b" }}>
                DevFlow
              </h1>
              <span
                style={{
                  color: "#85859a",
                  fontSize: 10,
                  letterSpacing: 1.5,
                  fontWeight: 700,
                }}
              >
                TEAM WORKSPACE
              </span>
            </div>
          </div>
          <h2 style={{ margin: "0 0 8px", color: "#25243a", fontSize: 24 }}>
            {authMode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p style={{ margin: "0 0 25px", color: "#77788b", fontSize: 14 }}>
            {authMode === "login"
              ? "Sign in to continue to your workspace."
              : "Choose your workspace role and request access to DevFlow."}
          </p>
          <form onSubmit={handleAuthSubmit}>
            {authMode === "register" && (
              <>
                <label style={{ display: "block", marginBottom: 16 }}>
                  <span
                    style={{
                      display: "block",
                      marginBottom: 7,
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#55566b",
                    }}
                  >
                    Full name
                  </span>
                  <div style={{ position: "relative" }}>
                    <UserRound
                      size={17}
                      style={{
                        position: "absolute",
                        left: 13,
                        top: 13,
                        color: "#9293a5",
                      }}
                    />
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={authForm.name}
                      onChange={(event) =>
                        setAuthForm({ ...authForm, name: event.target.value })
                      }
                      placeholder="Enter your name"
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "12px 13px 12px 40px",
                        border: "1px solid #e2e3eb",
                        borderRadius: 9,
                        fontSize: 14,
                      }}
                    />
                  </div>
                </label>
                <label style={{ display: "block", marginBottom: 16 }}>
                  <span
                    style={{
                      display: "block",
                      marginBottom: 7,
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#55566b",
                    }}
                  >
                    Select role
                  </span>
                  <select
                    required
                    value={authForm.role}
                    onChange={(event) =>
                      setAuthForm({ ...authForm, role: event.target.value })
                    }
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "12px 13px",
                      border: "1px solid #e2e3eb",
                      borderRadius: 9,
                      fontSize: 14,
                      background: "#fff",
                    }}
                  >
                    <option value="DEVELOPER">Developer</option>
                    <option value="TESTER">Tester</option>
                    <option value="TEAM_LEAD">Team Lead</option>
                  </select>
                </label>
              </>
            )}
            <label style={{ display: "block", marginBottom: 16 }}>
              <span
                style={{
                  display: "block",
                  marginBottom: 7,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#55566b",
                }}
              >
                Email address
              </span>
              <div style={{ position: "relative" }}>
                <Mail
                  size={17}
                  style={{
                    position: "absolute",
                    left: 13,
                    top: 13,
                    color: "#9293a5",
                  }}
                />
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(event) =>
                    setAuthForm({ ...authForm, email: event.target.value })
                  }
                  placeholder="you@example.com"
                  autoComplete="email"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px 13px 12px 40px",
                    border: "1px solid #e2e3eb",
                    borderRadius: 9,
                    fontSize: 14,
                  }}
                />
              </div>
            </label>
            <label style={{ display: "block", marginBottom: 18 }}>
              <span
                style={{
                  display: "block",
                  marginBottom: 7,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#55566b",
                }}
              >
                Password
              </span>
              <div style={{ position: "relative" }}>
                <LockKeyhole
                  size={17}
                  style={{
                    position: "absolute",
                    left: 13,
                    top: 13,
                    color: "#9293a5",
                  }}
                />
                <input
                  type="password"
                  required
                  minLength={authMode === "register" ? 8 : undefined}
                  value={authForm.password}
                  onChange={(event) =>
                    setAuthForm({ ...authForm, password: event.target.value })
                  }
                  placeholder={
                    authMode === "register"
                      ? "At least 8 characters"
                      : "Enter your password"
                  }
                  autoComplete={
                    authMode === "login" ? "current-password" : "new-password"
                  }
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px 13px 12px 40px",
                    border: "1px solid #e2e3eb",
                    borderRadius: 9,
                    fontSize: 14,
                  }}
                />
              </div>
            </label>
            {authMessage && (
              <div
                role="status"
                style={{
                  color: "#176b45",
                  background: "#eaf8f0",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 13,
                  lineHeight: 1.5,
                  marginBottom: 16,
                }}
              >
                {authMessage}
              </div>
            )}
            {authError && (
              <div
                role="alert"
                style={{
                  color: "#c43d4b",
                  background: "#fff0f1",
                  borderRadius: 8,
                  padding: "10px 12px",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={authLoading}
              style={{
                width: "100%",
                border: 0,
                borderRadius: 9,
                padding: 13,
                color: "#fff",
                background: authLoading
                  ? "#9b94dc"
                  : "linear-gradient(135deg, #6756d9, #4033a4)",
                fontWeight: 700,
                fontSize: 14,
                cursor: authLoading ? "wait" : "pointer",
              }}
            >
              {authLoading
                ? "Please wait..."
                : authMode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>
          <p
            style={{
              textAlign: "center",
              color: "#77788b",
              fontSize: 13,
              margin: "22px 0 0",
            }}
          >
            {authMode === "login"
              ? "New to DevFlow? "
              : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                const nextMode = authMode === "login" ? "register" : "login";
                window.history.pushState(
                  {},
                  "",
                  nextMode === "register" ? "#register" : "#login",
                );
                setAuthMode(nextMode);
                setShowLanding(false);
                setAuthError("");
                setAuthMessage("");
                setAuthForm({
                  name: "",
                  email: authForm.email,
                  password: "",
                  role: "DEVELOPER",
                });
              }}
              style={{
                border: 0,
                background: "none",
                color: "#5144b5",
                fontWeight: 700,
                cursor: "pointer",
                padding: 0,
              }}
            >
              {authMode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
          {authMode === "register" && (
            <p
              style={{
                textAlign: "center",
                color: "#999aaa",
                fontSize: 11,
                margin: "12px 0 0",
              }}
            >
              New accounts require Admin approval before you can sign in.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>
        <div className="brand">
          <div className="brand-logo">D</div>
          {sidebarOpen && (
            <div className="brand-name">
              <h2>DevFlow</h2>
              <span>TEAM WORKSPACE</span>
            </div>
          )}
        </div>

        <div className="workspace">
          {sidebarOpen && <span className="workspace-label">WORKSPACE</span>}
        </div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSearchQuery("");
                  setShowNotifications(false);
                }}
              >
                <Icon size={19} />
                {sidebarOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {(currentUser?.name || "U").charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="profile-info">
                <strong>{currentUser?.name || "User"}</strong>
                <span>{(currentUser?.role || "MEMBER").replace("_", " ")}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="nav-item"
            onClick={openChangePassword}
            title="Change Password"
            style={{
              width: "100%",
              marginTop: 10,
              justifyContent: sidebarOpen ? "flex-start" : "center",
            }}
          >
            <LockKeyhole size={18} />
            {sidebarOpen && <span>Change Password</span>}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              Workspace <span>/</span> {activePage}
            </div>
          </div>

          <div className="topbar-right">
            {activePage === "Dashboard" && (
              <div className="search-box">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search dashboard..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search dashboard"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            )}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="icon-button notification"
                onClick={() => {
                  const nextOpen = !showNotifications;
                  setShowNotifications(nextOpen);
                  if (nextOpen) {
                    fetchNotifications();
                    fetchUnreadCount();
                  }
                }}
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
                title="Notifications"
                aria-expanded={showNotifications}
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -5,
                      right: -5,
                      minWidth: 17,
                      height: 17,
                      padding: "0 4px",
                      borderRadius: 20,
                      background: "#e5485d",
                      color: "#fff",
                      fontSize: 10,
                      fontWeight: 800,
                      display: "grid",
                      placeItems: "center",
                      border: "2px solid #fff",
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  style={{
                    position: "absolute",
                    top: 46,
                    right: 0,
                    width: 360,
                    maxWidth: "min(90vw, 360px)",
                    maxHeight: 440,
                    overflowY: "auto",
                    background: "#fff",
                    border: "1px solid #e7e7ef",
                    borderRadius: 12,
                    boxShadow: "0 14px 40px rgba(25, 25, 55, .18)",
                    zIndex: 1200,
                    color: "#29283d",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "15px 16px",
                      borderBottom: "1px solid #eeeef3",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 14 }}>Notifications</strong>
                      <div
                        style={{ fontSize: 11, color: "#85859a", marginTop: 3 }}
                      >
                        {unreadCount} unread
                      </div>
                    </div>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsAsRead}
                          style={{
                            border: 0,
                            background: "none",
                            color: "#5144b5",
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => setShowNotifications(false)}
                        aria-label="Close notifications"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                  {notifications.length === 0 ? (
                    <div
                      style={{
                        padding: 28,
                        textAlign: "center",
                        color: "#85859a",
                        fontSize: 13,
                      }}
                    >
                      You're all caught up. No notifications yet.
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        type="button"
                        key={notification.id}
                        onClick={() =>
                          !notification.read &&
                          markNotificationAsRead(notification.id)
                        }
                        style={{
                          width: "100%",
                          display: "block",
                          textAlign: "left",
                          padding: "13px 16px",
                          border: 0,
                          borderBottom: "1px solid #f0f0f4",
                          background: notification.read ? "#fff" : "#f6f4ff",
                          cursor: notification.read ? "default" : "pointer",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 10,
                            alignItems: "center",
                          }}
                        >
                          <strong style={{ fontSize: 12, color: "#29283d" }}>
                            {notification.title}
                          </strong>
                          {!notification.read && (
                            <span
                              style={{
                                width: 7,
                                height: 7,
                                borderRadius: "50%",
                                background: "#6756d9",
                                flexShrink: 0,
                              }}
                            />
                          )}
                        </div>
                        <p
                          style={{
                            margin: "6px 0",
                            fontSize: 12,
                            lineHeight: 1.45,
                            color: "#626276",
                          }}
                        >
                          {notification.message}
                        </p>
                        <span style={{ fontSize: 10, color: "#9999a8" }}>
                          {notification.createdAt
                            ? new Date(notification.createdAt).toLocaleString()
                            : ""}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
            <div className="topbar-avatar">
              {(currentUser?.name || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="page-content">
          <div className="page-heading">
            <div>
              <span className="welcome-text">OVERVIEW</span>
              <h1>{activePage}</h1>
              <p>
                Welcome back, {currentUser?.name || "User"}! Here's what's
                happening today.
              </p>
            </div>

            {activePage === "Projects" && canManageProjects && (
              <button className="primary-button" onClick={openCreateProject}>
                <Plus size={18} /> Create Project
              </button>
            )}

            {activePage === "Tasks" && canManageTasks && (
              <button className="primary-button" onClick={openCreateTask}>
                <Plus size={18} /> Create Task
              </button>
            )}

            {activePage === "Bugs" && canReportBugs && (
              <button className="primary-button" onClick={openCreateBug}>
                <Plus size={18} /> Report Bug
              </button>
            )}

            {activePage === "Team" && canManageMembers && (
              <button className="primary-button" onClick={openCreateUser}>
                <Plus size={18} /> Add Team Member
              </button>
            )}

            {activePage === "Dashboard" && canManageProjects && (
              <button className="primary-button" onClick={openCreateProject}>
                <Plus size={18} /> Create New
              </button>
            )}
          </div>
          {/* DASHBOARD */}
          {activePage === "Dashboard" &&
            (loading ? (
              <div className="panel">Loading dashboard...</div>
            ) : (
              dashboardData && (
                <>
                  <div
                    className="stats-grid"
                    style={{
                      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    }}
                  >
                    {(isAssignedRole
                      ? [
                          {
                            title: "My Assigned Tasks",
                            value: assignedTasks.length,
                            description: "Tasks assigned to you",
                            icon: ListTodo,
                            color: "blue",
                          },
                          {
                            title: "In Progress",
                            value: assignedTasks.filter(
                              (task) => task.status === "IN_PROGRESS",
                            ).length,
                            description: "Your active tasks",
                            icon: Clock,
                            color: "purple",
                          },
                          {
                            title: "Completed",
                            value: assignedTasks.filter(
                              (task) => task.status === "COMPLETED",
                            ).length,
                            description: "Your completed tasks",
                            icon: CheckCircle2,
                            color: "green",
                          },
                        ]
                      : stats
                    ).map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <div className="stat-card" key={stat.title}>
                          <div className="stat-top">
                            <span>{stat.title}</span>
                            <div className={`stat-icon ${stat.color}`}>
                              <Icon size={20} />
                            </div>
                          </div>
                          <h2>{stat.value}</h2>
                          <div className="stat-description">
                            {stat.description}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!isAssignedRole && (
                    <div className="dashboard-grid">
                      <div className="panel project-panel">
                        <div className="panel-heading">
                          <div>
                            <h3>Recent Projects</h3>
                            <p>Track your team's active projects</p>
                          </div>
                          <button
                            className="text-button"
                            onClick={() => setActivePage("Projects")}
                          >
                            View all <ArrowUpRight size={15} />
                          </button>
                        </div>

                        {filteredProjects.slice(0, 3).map((project) => (
                          <div className="project-row" key={project.id}>
                            <div className="project-icon">D</div>
                            <div className="project-details">
                              <strong>{project.name}</strong>
                              <span>{project.description}</span>
                            </div>
                            <span
                              className={`status ${statusClass(project.status)}`}
                            >
                              {project.status}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="panel task-panel">
                        <div className="panel-heading">
                          <div>
                            <h3>Task Overview</h3>
                            <p>Current task progress</p>
                          </div>
                          <ListTodo size={20} />
                        </div>

                        <div className="task-progress">
                          <div className="progress-circle">
                            <strong>
                              {dashboardData.totalTasks
                                ? Math.round(
                                    (dashboardData.completedTasks /
                                      dashboardData.totalTasks) *
                                      100,
                                  )
                                : 0}
                              %
                            </strong>
                          </div>
                          <div>
                            <h2>
                              {dashboardData.completedTasks} /{" "}
                              {dashboardData.totalTasks}
                            </h2>
                            <span>Tasks completed</span>
                          </div>
                        </div>

                        <div className="progress-bar">
                          <div
                            style={{
                              width: `${
                                dashboardData.totalTasks
                                  ? (dashboardData.completedTasks /
                                      dashboardData.totalTasks) *
                                    100
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>

                        <div style={{ marginTop: 24 }}>
                          <div className="panel-heading">
                            <div>
                              <h3>Bug Status</h3>
                              <p>Current bug tracking summary</p>
                            </div>
                            <Bug size={20} />
                          </div>
                          {[
                            {
                              label: "Open",
                              value: bugs.filter((bug) => bug.status === "OPEN")
                                .length,
                            },
                            {
                              label: "In Progress",
                              value: bugs.filter(
                                (bug) => bug.status === "IN_PROGRESS",
                              ).length,
                            },
                            {
                              label: "Fixed / Verified",
                              value: bugs.filter((bug) =>
                                ["FIXED", "VERIFIED"].includes(bug.status),
                              ).length,
                            },
                            {
                              label: "Reopened",
                              value: bugs.filter(
                                (bug) => bug.status === "REOPENED",
                              ).length,
                            },
                          ].map((item) => (
                            <div
                              key={item.label}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: "9px 0",
                                borderBottom: "1px solid #ededf2",
                                fontSize: 13,
                              }}
                            >
                              <span style={{ color: "#73778a" }}>
                                {item.label}
                              </span>
                              <strong>{item.value}</strong>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  {isAssignedRole && (
                    <div className="panel" style={{ marginTop: 20 }}>
                      <div className="panel-heading">
                        <div>
                          <h3>My Assigned Tasks</h3>
                          <p>Only tasks assigned to your account</p>
                        </div>
                        <button
                          className="text-button"
                          onClick={() => setActivePage("Tasks")}
                        >
                          View tasks <ArrowUpRight size={15} />
                        </button>
                      </div>
                      {assignedTasks.slice(0, 5).map((task) => (
                        <div className="activity-row" key={task.id}>
                          <div style={{ flex: 1 }}>
                            <strong>{task.title}</strong>
                            <p>
                              {task.project?.name || "No project"} · Due{" "}
                              {task.dueDate || "Not set"}
                            </p>
                          </div>
                          <span
                            className={`status ${statusClass(task.status)}`}
                          >
                            {task.status}
                          </span>
                        </div>
                      ))}
                      {assignedTasks.length === 0 && (
                        <p style={{ color: "#73778a" }}>
                          No tasks have been assigned to you yet.
                        </p>
                      )}
                    </div>
                  )}
                </>
              )
            ))}

          {/* ACTIVITY HISTORY */}
          {activePage === "Activity History" && (
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Activity</h3>
                  <p>Track task and bug changes across your workspace</p>
                </div>
                <button
                  type="button"
                  className="text-button"
                  onClick={fetchActivities}
                >
                  Refresh <History size={15} />
                </button>
              </div>
              {activityLoading ? (
                <p style={{ padding: 16, color: "#73778a" }}>
                  Loading activity history...
                </p>
              ) : activities.length === 0 ? (
                <p style={{ padding: 16, color: "#73778a" }}>
                  No activity has been recorded yet.
                </p>
              ) : (
                <div>
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="activity-row"
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                        padding: "14px 4px",
                        borderBottom: "1px solid #ededf2",
                      }}
                    >
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          display: "grid",
                          placeItems: "center",
                          background:
                            activity.entityType === "BUG"
                              ? "#fff0f1"
                              : "#f0efff",
                          color:
                            activity.entityType === "BUG"
                              ? "#d94b58"
                              : "#5144b5",
                          flexShrink: 0,
                        }}
                      >
                        {activity.entityType === "BUG" ? (
                          <Bug size={17} />
                        ) : (
                          <ListTodo size={17} />
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ fontSize: 13 }}>
                          {activity.description ||
                            `${activity.action} ${activity.entityType}`}
                        </strong>
                        <p
                          style={{
                            margin: "5px 0 0",
                            color: "#85859a",
                            fontSize: 11,
                          }}
                        >
                          {activity.performedBy?.name || "Unknown user"} ·{" "}
                          {activity.entityType} #{activity.entityId} ·{" "}
                          {activity.createdAt
                            ? new Date(activity.createdAt).toLocaleString()
                            : ""}
                        </p>
                      </div>
                      <span
                        className="status planned-status"
                        style={{ fontSize: 10 }}
                      >
                        {activity.action}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROJECTS */}
          {activePage === "Projects" && (
            <div className="panel">
              <div
                className="search-box page-search"
                style={{ width: "100%", maxWidth: 380, marginBottom: 18 }}
              >
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search projects"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="panel-heading">
                <div>
                  <h3>All Projects</h3>
                  <p>Manage your team's projects</p>
                </div>
                <FolderKanban size={22} />
              </div>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                    fontSize: 13,
                  }}
                >
                  <thead>
                    <tr>
                      <th style={tableHeader}>Project</th>
                      <th style={tableHeader}>Start Date</th>
                      <th style={tableHeader}>End Date</th>
                      <th style={tableHeader}>Status</th>
                      <th style={tableHeader}>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProjects.map((project) => (
                      <tr key={project.id}>
                        <td style={tableCell}>
                          <strong>{project.name}</strong>
                          <div style={{ color: "#9699a8", marginTop: 5 }}>
                            {project.description}
                          </div>
                        </td>
                        <td style={tableCell}>{project.startDate || "—"}</td>
                        <td style={tableCell}>{project.endDate || "—"}</td>
                        <td style={tableCell}>
                          <span
                            className={`status ${statusClass(project.status)}`}
                          >
                            {project.status}
                          </span>
                        </td>
                        <td style={tableCell}>
                          {canManageProjects && (
                            <>
                              <button
                                className="icon-button"
                                onClick={() => openEditProject(project)}
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="icon-button"
                                onClick={() => deleteProject(project.id)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredProjects.length === 0 && (
                <p style={{ padding: 16, color: "#73778a" }}>
                  {searchText
                    ? "No projects match your search."
                    : "No projects found."}
                </p>
              )}
            </div>
          )}

          {/* TASKS */}
          {activePage === "Tasks" && (
            <div className="panel">
              <div
                className="search-box page-search"
                style={{ width: "100%", maxWidth: 380, marginBottom: 18 }}
              >
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search tasks"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="panel-heading">
                <div>
                  <h3>All Tasks</h3>
                  <p>Manage assignments, priorities and progress</p>
                </div>
                <ListTodo size={22} />
              </div>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                    fontSize: 13,
                  }}
                >
                  <thead>
                    <tr>
                      <th style={tableHeader}>Task</th>
                      <th style={tableHeader}>Project</th>
                      <th style={tableHeader}>Assigned To</th>
                      <th style={tableHeader}>Priority</th>
                      <th style={tableHeader}>Due Date</th>
                      <th style={tableHeader}>Status</th>
                      <th style={tableHeader}>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(isAssignedRole
                      ? filteredTasks.filter(
                          (task) =>
                            String(task.assignedUser?.id ?? "") ===
                            String(currentUser?.id ?? ""),
                        )
                      : filteredTasks
                    ).map((task) => (
                      <tr key={task.id}>
                        <td style={tableCell}>
                          <strong>{task.title}</strong>
                          <div style={{ color: "#9699a8", marginTop: 5 }}>
                            {task.description}
                          </div>
                        </td>
                        <td style={tableCell}>{task.project?.name || "—"}</td>
                        <td style={tableCell}>
                          {task.assignedUser?.name || "Unassigned"}
                        </td>
                        <td style={tableCell}>{task.priority}</td>
                        <td style={tableCell}>{task.dueDate || "—"}</td>
                        <td style={tableCell}>
                          <select
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(task.id, e.target.value)
                            }
                            aria-label={`Update status for ${task.title}`}
                            style={inputStyle}
                          >
                            <option value="TODO">TODO</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="REVIEW">REVIEW</option>
                            <option value="COMPLETED">COMPLETED</option>
                          </select>
                        </td>
                        <td style={tableCell}>
                          {canManageTasks && (
                            <>
                              <button
                                className="icon-button"
                                onClick={() => openEditTask(task)}
                                title="Edit task"
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="icon-button"
                                onClick={() => deleteTask(task.id)}
                                title="Delete task"
                              >
                                <Trash2 size={17} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(isAssignedRole
                ? filteredTasks.filter(
                    (task) =>
                      String(task.assignedUser?.id ?? "") ===
                      String(currentUser?.id ?? ""),
                  ).length === 0
                : filteredTasks.length === 0) && (
                <p style={{ padding: 16, color: "#73778a" }}>
                  {searchText
                    ? "No tasks match your search."
                    : "No tasks found."}
                </p>
              )}
            </div>
          )}

          {/* BUGS */}
          {activePage === "Bugs" && canViewBugs && (
            <div className="panel">
              <div
                className="search-box page-search"
                style={{ width: "100%", maxWidth: 380, marginBottom: 18 }}
              >
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search bugs..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search bugs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="panel-heading">
                <div>
                  <h3>Bug Reports</h3>
                  <p>Track, assign and resolve reported bugs</p>
                </div>
                <Bug size={22} />
              </div>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                    fontSize: 13,
                  }}
                >
                  <thead>
                    <tr>
                      <th style={tableHeader}>Bug</th>
                      <th style={tableHeader}>Project</th>
                      <th style={tableHeader}>Reporter</th>
                      <th style={tableHeader}>Developer</th>
                      <th style={tableHeader}>Severity</th>
                      <th style={tableHeader}>Status</th>
                      <th style={tableHeader}>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBugs.map((bug) => (
                      <tr key={bug.id}>
                        <td style={tableCell}>
                          <strong>{bug.title}</strong>
                          <div
                            style={{
                              color: "#9699a8",
                              marginTop: 5,
                              maxWidth: 230,
                            }}
                          >
                            {bug.description}
                          </div>
                        </td>
                        <td style={tableCell}>{bug.project?.name || "—"}</td>
                        <td style={tableCell}>{bug.reporter?.name || "—"}</td>
                        <td style={tableCell}>
                          {bug.assignedDeveloper?.name || "Unassigned"}
                        </td>
                        <td style={tableCell}>
                          <span
                            className={`status priority-${bug.severity?.toLowerCase()}`}
                          >
                            {bug.severity}
                          </span>
                        </td>
                        <td style={tableCell}>
                          <select
                            value={bug.status}
                            onChange={(e) =>
                              updateBugStatus(bug.id, e.target.value)
                            }
                            style={{ ...inputStyle, minWidth: 125 }}
                          >
                            <option value="OPEN">OPEN</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="FIXED">FIXED</option>
                            <option value="VERIFIED">VERIFIED</option>
                            <option value="REOPENED">REOPENED</option>
                          </select>
                        </td>
                        <td style={tableCell}>
                          {canManageWorkspace && (
                            <>
                              <button
                                className="icon-button"
                                title="Edit bug"
                                onClick={() => openEditBug(bug)}
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="icon-button"
                                title="Delete bug"
                                onClick={() => deleteBug(bug.id)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredBugs.length === 0 && (
                <p style={{ padding: 16, color: "#73778a" }}>
                  {searchText
                    ? "No bugs match your search."
                    : "No bugs reported yet."}
                </p>
              )}
            </div>
          )}

          {/* TEAM AND USER ACCESS MANAGEMENT */}
          {activePage === "Team" && canManageMembers && (
            <>
              <div className="panel" style={{ marginBottom: 22 }}>
                <div className="panel-heading">
                  <div>
                    <h3>User Access Management</h3>
                    <p>Review and decide which new users can access DevFlow.</p>
                  </div>
                  <div
                    style={{
                      minWidth: 30,
                      height: 30,
                      padding: "0 9px",
                      borderRadius: 16,
                      display: "grid",
                      placeItems: "center",
                      background: "#fff4df",
                      color: "#a66a12",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {pendingUsers.length}
                  </div>
                </div>

                {pendingUsers.length === 0 ? (
                  <p
                    style={{
                      padding: "12px 0",
                      color: "#73778a",
                      fontSize: 13,
                    }}
                  >
                    No pending registration requests.
                  </p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        minWidth: 620,
                      }}
                    >
                      <thead>
                        <tr>
                          <th style={tableHeader}>Name</th>
                          <th style={tableHeader}>Email</th>
                          <th style={tableHeader}>Requested Role</th>
                          <th style={tableHeader}>Status</th>
                          <th style={tableHeader}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingUsers.map((user) => (
                          <tr key={user.id}>
                            <td style={tableCell}>{user.name}</td>
                            <td style={tableCell}>{user.email}</td>
                            <td style={tableCell}>
                              {(user.role || "").replace("_", " ")}
                            </td>
                            <td style={tableCell}>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "5px 9px",
                                  borderRadius: 20,
                                  background: "#fff4df",
                                  color: "#a66a12",
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}
                              >
                                PENDING
                              </span>
                            </td>
                            <td style={{ ...tableCell, whiteSpace: "nowrap" }}>
                              <button
                                type="button"
                                className="primary-button"
                                disabled={approvalLoadingId === user.id}
                                onClick={() =>
                                  reviewRegistration(user.id, "approve")
                                }
                                style={{
                                  display: "inline-flex",
                                  padding: "8px 12px",
                                  marginRight: 8,
                                  background: "#21865b",
                                }}
                              >
                                {approvalLoadingId === user.id
                                  ? "Please wait..."
                                  : "Approve"}
                              </button>
                              <button
                                type="button"
                                disabled={approvalLoadingId === user.id}
                                onClick={() =>
                                  reviewRegistration(user.id, "reject")
                                }
                                style={{
                                  border: "1px solid #e6b8bd",
                                  borderRadius: 8,
                                  padding: "8px 12px",
                                  background: "#fff",
                                  color: "#bd3f4b",
                                  fontWeight: 600,
                                }}
                              >
                                Reject
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="panel">
                <div
                  className="search-box page-search"
                  style={{ width: "100%", maxWidth: 380, marginBottom: 18 }}
                >
                  <Search size={17} />
                  <input
                    type="search"
                    placeholder="Search team members..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    aria-label="Search team members"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <div className="panel-heading">
                  <div>
                    <h3>Team Members</h3>
                    <p>Users registered in DevFlow</p>
                  </div>
                  <Users size={22} />
                </div>

                {filteredUsers.map((user) => (
                  <div className="activity-row" key={user.id}>
                    <div className="avatar">{user.name?.charAt(0)}</div>
                    <div style={{ flex: 1 }}>
                      <strong>{user.name}</strong>
                      <p>{user.email}</p>
                    </div>
                    <span>{user.role}</span>
                    {canManageMembers &&
                      String(user.id) !== String(currentUser?.id) && (
                        <button
                          type="button"
                          className="icon-button"
                          title="Delete team member"
                          aria-label={`Delete ${user.name}`}
                          onClick={() => requestDelete("user", user.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
                  </div>
                ))}

                {filteredUsers.length === 0 && (
                  <p style={{ padding: 16, color: "#73778a" }}>
                    {searchText
                      ? "No team members match your search."
                      : "No team members found."}
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 24,
            right: 24,
            zIndex: 3000,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 18px",
            borderRadius: 10,
            color: "#fff",
            background: toast.type === "error" ? "#b93845" : "#21865b",
            boxShadow: "0 8px 28px rgba(0,0,0,.22)",
            maxWidth: 360,
          }}
        >
          {toast.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setToast(null)}
            style={{
              border: 0,
              background: "transparent",
              color: "white",
              cursor: "pointer",
              marginLeft: 6,
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {confirmDialog && (
        <div style={{ ...modalOverlay, zIndex: 2500 }}>
          <div style={{ ...modalContent, maxWidth: 420 }}>
            <div style={modalHeader}>
              <h2>Confirm deletion</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setConfirmDialog(null)}
              >
                <X />
              </button>
            </div>
            <p style={{ color: "#777b8d", lineHeight: 1.6 }}>
              Are you sure you want to delete this {confirmDialog.type}? This
              action cannot be undone.
            </p>
            <div style={modalActions}>
              <button
                type="button"
                className="text-button"
                onClick={() => setConfirmDialog(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary-button"
                style={{ background: "#c43d4b" }}
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {showChangePassword && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: 440 }}>
            <div style={modalHeader}>
              <div>
                <h2 style={{ margin: 0 }}>Change Password</h2>
                <p
                  style={{ margin: "6px 0 0", color: "#777b8d", fontSize: 13 }}
                >
                  Update your DevFlow account password.
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowChangePassword(false)}
                aria-label="Close change password"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={changePassword}>
              <label style={labelStyle}>Current Password</label>
              <input
                type="password"
                style={inputStyle}
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: event.target.value,
                  })
                }
                placeholder="Enter current password"
              />

              <label style={labelStyle}>New Password</label>
              <input
                type="password"
                style={inputStyle}
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: event.target.value,
                  })
                }
                placeholder="At least 8 characters"
              />

              <label style={labelStyle}>Confirm New Password</label>
              <input
                type="password"
                style={inputStyle}
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: event.target.value,
                  })
                }
                placeholder="Re-enter new password"
              />

              {passwordError && <p style={errorStyle}>{passwordError}</p>}

              <div style={modalActions}>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowChangePassword(false)}
                  disabled={changingPassword}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={changingPassword}
                >
                  {changingPassword ? "Updating..." : "Change Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TEAM MEMBER MODAL */}
      {showUserForm && canManageMembers && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <div style={modalHeader}>
              <h2>Add Team Member</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowUserForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveUser}>
              <label style={labelStyle}>Full Name *</label>
              <input
                style={inputStyle}
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={userForm.name}
                onChange={(e) =>
                  setUserForm({ ...userForm, name: e.target.value })
                }
                placeholder="Enter team member name"
              />

              <label style={labelStyle}>Email Address *</label>
              <input
                style={inputStyle}
                type="email"
                required
                maxLength={150}
                value={userForm.email}
                onChange={(e) =>
                  setUserForm({ ...userForm, email: e.target.value })
                }
                placeholder="Enter email address"
              />

              <label style={labelStyle}>Temporary Password *</label>
              <input
                style={inputStyle}
                type="password"
                required
                minLength={8}
                value={userForm.password}
                onChange={(e) =>
                  setUserForm({ ...userForm, password: e.target.value })
                }
                placeholder="At least 8 characters"
                autoComplete="new-password"
              />

              <label style={labelStyle}>Role *</label>
              <select
                style={inputStyle}
                value={userForm.role}
                onChange={(e) =>
                  setUserForm({ ...userForm, role: e.target.value })
                }
              >
                <option value="ADMIN">ADMIN</option>
                <option value="TEAM_LEAD">TEAM_LEAD</option>
                <option value="DEVELOPER">DEVELOPER</option>
                <option value="TESTER">TESTER</option>
              </select>

              {userError && <p style={errorStyle}>{userError}</p>}

              <div style={modalActions}>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowUserForm(false)}
                >
                  Cancel
                </button>
                <button className="primary-button" disabled={saving}>
                  {saving ? "Saving..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT MODAL */}
      {showProjectForm && canManageProjects && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <div style={modalHeader}>
              <h2>{editingProjectId ? "Edit Project" : "Create Project"}</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowProjectForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveProject}>
              <label style={labelStyle}>Project Name *</label>
              <input
                style={inputStyle}
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={projectForm.name}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, name: e.target.value })
                }
                placeholder="Enter project name"
              />

              <label style={labelStyle}>Description</label>
              <textarea
                style={{ ...inputStyle, minHeight: 85, resize: "vertical" }}
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value,
                  })
                }
                placeholder="Enter project description"
              />

              <label style={labelStyle}>Start Date</label>
              <input
                style={inputStyle}
                type="date"
                value={projectForm.startDate}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    startDate: e.target.value,
                  })
                }
              />

              <label style={labelStyle}>End Date</label>
              <input
                style={inputStyle}
                type="date"
                value={projectForm.endDate}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    endDate: e.target.value,
                  })
                }
              />

              <label style={labelStyle}>Status</label>
              <select
                style={inputStyle}
                value={projectForm.status}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, status: e.target.value })
                }
              >
                <option value="PLANNED">PLANNED</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>

              {formError && <p style={errorStyle}>{formError}</p>}

              <div style={modalActions}>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowProjectForm(false)}
                >
                  Cancel
                </button>
                <button className="primary-button" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingProjectId
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TASK MODAL */}
      {showTaskForm && canManageTasks && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <div style={modalHeader}>
              <h2>{editingTaskId ? "Edit Task" : "Create Task"}</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowTaskForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveTask}>
              <label style={labelStyle}>Task Title *</label>
              <input
                style={inputStyle}
                type="text"
                required
                minLength={3}
                maxLength={150}
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, title: e.target.value })
                }
                placeholder="Enter task title"
              />

              <label style={labelStyle}>Description</label>
              <textarea
                style={{ ...inputStyle, minHeight: 85, resize: "vertical" }}
                value={taskForm.description}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    description: e.target.value,
                  })
                }
                placeholder="Enter task description"
              />

              <label style={labelStyle}>Project *</label>
              <select
                style={inputStyle}
                required
                value={taskForm.projectId}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    projectId: e.target.value,
                  })
                }
              >
                <option value="">Select Project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>

              <label style={labelStyle}>Assign To</label>
              <select
                style={inputStyle}
                value={taskForm.assignedUserId}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    assignedUserId: e.target.value,
                  })
                }
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>

              <label style={labelStyle}>Priority</label>
              <select
                style={inputStyle}
                value={taskForm.priority}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, priority: e.target.value })
                }
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>

              <label style={labelStyle}>Status</label>
              <select
                style={inputStyle}
                value={taskForm.status}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, status: e.target.value })
                }
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="REVIEW">REVIEW</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>

              <label style={labelStyle}>Due Date</label>
              <input
                style={inputStyle}
                type="date"
                value={taskForm.dueDate}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, dueDate: e.target.value })
                }
              />

              {taskError && <p style={errorStyle}>{taskError}</p>}

              <div style={modalActions}>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowTaskForm(false)}
                >
                  Cancel
                </button>
                <button className="primary-button" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingTaskId
                      ? "Save Changes"
                      : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BUG MODAL */}
      {showBugForm &&
        canReportBugs &&
        (editingBugId ? canManageWorkspace : true) && (
          <div style={modalOverlay}>
            <div style={modalContent}>
              <div style={modalHeader}>
                <h2>{editingBugId ? "Edit Bug" : "Report Bug"}</h2>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setShowBugForm(false)}
                >
                  <X />
                </button>
              </div>

              <form onSubmit={saveBug}>
                <label style={labelStyle}>Bug Title *</label>
                <input
                  style={inputStyle}
                  type="text"
                  required
                  minLength={3}
                  maxLength={150}
                  value={bugForm.title}
                  onChange={(e) =>
                    setBugForm({ ...bugForm, title: e.target.value })
                  }
                  placeholder="Enter bug title"
                />

                <label style={labelStyle}>Description</label>
                <textarea
                  style={{ ...inputStyle, minHeight: 85, resize: "vertical" }}
                  value={bugForm.description}
                  onChange={(e) =>
                    setBugForm({
                      ...bugForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe the bug"
                />

                <label style={labelStyle}>Project *</label>
                <select
                  style={inputStyle}
                  required
                  value={bugForm.projectId}
                  onChange={(e) =>
                    setBugForm({
                      ...bugForm,
                      projectId: e.target.value,
                    })
                  }
                >
                  <option value="">Select Project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>

                {canManageWorkspace ? (
                  <>
                    <label style={labelStyle}>Reporter *</label>
                    <select
                      style={inputStyle}
                      required
                      value={bugForm.reporterId}
                      onChange={(e) =>
                        setBugForm({ ...bugForm, reporterId: e.target.value })
                      }
                    >
                      <option value="">Select Reporter</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <>
                    <label style={labelStyle}>Reporter</label>
                    <input
                      style={inputStyle}
                      value={currentUser?.name || "Current user"}
                      readOnly
                    />
                  </>
                )}

                {canManageWorkspace && (
                  <>
                    <label style={labelStyle}>Assigned Developer</label>
                    <select
                      style={inputStyle}
                      value={bugForm.assignedDeveloperId}
                      onChange={(e) =>
                        setBugForm({
                          ...bugForm,
                          assignedDeveloperId: e.target.value,
                        })
                      }
                    >
                      <option value="">Unassigned</option>
                      {users
                        .filter((user) => user.role === "DEVELOPER")
                        .map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name}
                          </option>
                        ))}
                    </select>
                  </>
                )}

                <label style={labelStyle}>Severity</label>
                <select
                  style={inputStyle}
                  value={bugForm.severity}
                  onChange={(e) =>
                    setBugForm({ ...bugForm, severity: e.target.value })
                  }
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>

                <label style={labelStyle}>Status</label>
                <select
                  style={inputStyle}
                  value={bugForm.status}
                  onChange={(e) =>
                    setBugForm({ ...bugForm, status: e.target.value })
                  }
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="FIXED">FIXED</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="REOPENED">REOPENED</option>
                </select>

                {bugError && <p style={errorStyle}>{bugError}</p>}

                <div style={modalActions}>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setShowBugForm(false)}
                  >
                    Cancel
                  </button>
                  <button className="primary-button" disabled={saving}>
                    {saving
                      ? "Saving..."
                      : editingBugId
                        ? "Save Changes"
                        : "Report Bug"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}

export default App;
