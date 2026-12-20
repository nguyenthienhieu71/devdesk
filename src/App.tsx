import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCheck,
  ChevronRight,
  Clock,
  Filter,
  Headphones,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Ticket as TicketIcon,
  Users,
  X,
} from "lucide-react";
import {
  api,
  setCSRF,
  categories,
  priorities,
  statuses,
  transitions,
  date,
  roleLabel,
  type Auth,
  type Ticket,
  type User,
} from "./api";
type View = "overview" | "tickets" | "users" | "guide" | "settings";
function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="dialog"
      aria-labelledby="dialog-title"
    >
      <header>
        <h2 id="dialog-title">{title}</h2>
        <button className="icon" onClick={onClose} aria-label="Đóng cửa sổ">
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function Login({ onLogin }: { onLogin: (a: Auth) => void }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onLogin(await api<Auth>("/auth/login", "POST", { email, password }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <section className="login-story">
        <div className="brand">
          <span>
            D<span />
          </span>
          <strong>
            DevDesk<span>SUPPORT WORKSPACE</span>
          </strong>
        </div>
        <div>
          <span className="eyebrow">BETTER SUPPORT. BETTER WORK.</span>
          <h1>
            Mọi vấn đề.
            <br />
            Một điểm kết nối.
          </h1>
          <p>
            Đồng hành cùng đội ngũ của bạn, từ yêu cầu đầu tiên đến giải pháp
            cuối cùng.
          </p>
          <div className="login-illustration">
            <div>
              <TicketIcon size={28} />
              <span>
                Yêu cầu mới<small>Không thể kết nối VPN</small>
              </span>
              <i />
            </div>
            <span className="flow-line" />
            <div>
              <CheckCheck size={28} />
              <span>
                Đã giải quyết<small>Sẵn sàng trở lại công việc</small>
              </span>
              <i />
            </div>
          </div>
        </div>
        <small>DevDesk / Dự án portfolio full stack</small>
      </section>
      <section className="login-form">
        <div>
          <span className="pill">
            <ShieldCheck size={14} /> Không gian hỗ trợ IT
          </span>
          <h2>Chào mừng trở lại.</h2>
          <p>Đăng nhập để tiếp tục vào không gian làm việc.</p>
          <form onSubmit={submit}>
            <label>
              Email
              <input
                type="email"
                required
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="ban@congty.com"
              />
            </label>
            <label>
              Mật khẩu
              <input
                type="password"
                required
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="primary wide" disabled={busy}>
              {busy ? "Đang đăng nhập…" : "Vào không gian làm việc"}
              <ArrowRight size={17} />
            </button>
          </form>
          <details className="demo-hint">
            <summary>Tài khoản chạy thử trên máy cá nhân</summary>
            <p>
              Email: <code>admin@devdesk.local</code>,{" "}
              <code>agent@devdesk.local</code> hoặc{" "}
              <code>user@devdesk.local</code>.
            </p>
            <p>
              Mật khẩu demo: <code>DevDeskDemo!2026</code>. Tài khoản này chỉ
              tồn tại trong database demo local. Bản production dùng tài khoản
              bạn cấu hình.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
export default function App() {
  const [auth, setAuth] = useState<Auth | null>(null),
    [ready, setReady] = useState(false),
    [view, setView] = useState<View>("overview"),
    [tickets, setTickets] = useState<Ticket[]>([]),
    [users, setUsers] = useState<User[]>([]),
    [agents, setAgents] = useState<{ id: number; name: string }[]>([]),
    [selected, setSelected] = useState<Ticket | null>(null),
    [create, setCreate] = useState(false),
    [newUser, setNewUser] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState("all"),
    [priority, setPriority] = useState("all"),
    [mine, setMine] = useState(false),
    [mobile, setMobile] = useState(false);
  const staff = auth?.user.role !== "requester";
  function logged(a: Auth) {
    setCSRF(a.csrf);
    setAuth(a);
  }
  useEffect(() => {
    api<Auth>("/auth/me")
      .then(logged)
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  async function refresh() {
    try {
      const [t, a] = await Promise.all([
        api<Ticket[]>("/tickets"),
        api<{ id: number; name: string }[]>("/agents"),
      ]);
      setTickets(t);
      setAgents(a);
      if (auth?.user.role === "admin") setUsers(await api<User[]>("/users"));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    if (auth) void refresh();
  }, [auth]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(id);
  }, [toast]);
  async function open(id: number) {
    try {
      setSelected(await api<Ticket>("/tickets/" + id));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function logout() {
    try {
      await api("/auth/logout", "POST");
      setAuth(null);
      setSelected(null);
      setTickets([]);
      setCSRF("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function update(data: unknown) {
    if (!selected) return;
    setBusy(true);
    try {
      await api("/tickets/" + selected.id, "PATCH", {
        version: selected.version,
        ...(data as object),
      });
      await open(selected.id);
      await refresh();
      setToast("Đã lưu thay đổi.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function navigate(v: View) {
    setView(v);
    setMobile(false);
    setQuery("");
    setStatus("all");
    setPriority("all");
    setMine(false);
  }
  const filtered = tickets.filter(
    (t) =>
      (status === "all" || t.status === status) &&
      (priority === "all" || t.priority === priority) &&
      (!mine || t.assignee_id === auth?.user.id) &&
      `${t.title} ${t.id} ${t.requester_name}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const active = tickets.filter(
      (t) => !["resolved", "closed"].includes(t.status),
    ),
    resolved = tickets.filter((t) => ["resolved", "closed"].includes(t.status)),
    rate = tickets.length
      ? Math.round((resolved.length / tickets.length) * 100)
      : 0;
  function exportCSV() {
    const escape = (value: unknown) =>
      '"' +
      String(value ?? "")
        .replace(/^[=+@\-\t\r]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const csv =
      "\ufeff" +
      [
        [
          "Mã",
          "Tiêu đề",
          "Trạng thái",
          "Ưu tiên",
          "Người gửi",
          "Phụ trách",
          "Tạo lúc",
        ],
        ...filtered.map((t) => [
          t.id,
          t.title,
          statuses[t.status],
          priorities[t.priority],
          t.requester_name,
          t.assignee_name,
          t.created_at,
        ]),
      ]
        .map((row) => row.map(escape).join(","))
        .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "devdesk-tickets.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  if (!ready) return <div className="loading">Đang mở DevDesk…</div>;
  if (!auth) return <Login onLogin={logged} />;
  const nav = [
    { id: "overview", name: "Tổng quan", icon: LayoutDashboard },
    { id: "tickets", name: "Yêu cầu hỗ trợ", icon: TicketIcon },
    { id: "users", name: "Thành viên", icon: Users },
    { id: "guide", name: "Trung tâm hướng dẫn", icon: BookOpen },
    { id: "settings", name: "Tài khoản", icon: Settings },
  ].filter((n) => n.id !== "users" || auth.user.role === "admin");
  return (
    <div className="app">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="brand">
          <span>
            D<span />
          </span>
          <strong>
            DevDesk<span>SUPPORT WORKSPACE</span>
          </strong>
        </div>
        <div className="workspace">
          <div>W</div>
          <span>
            Workspace của bạn<small>IT Support Team</small>
          </span>
          <ChevronRight size={14} />
        </div>
        <span className="nav-label">KHÔNG GIAN LÀM VIỆC</span>
        <nav aria-label="Điều hướng chính">
          {nav.map((n) => (
            <button
              key={n.id}
              className={view === n.id ? "active" : ""}
              onClick={() => navigate(n.id as View)}
            >
              <n.icon size={18} />
              {n.name}
              {n.id === "tickets" && <em>{active.length}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-card">
          <span className="support-icon">
            <Headphones size={24} />
          </span>
          <strong>Hỗ trợ bắt đầu từ lắng nghe.</strong>
          <p>Ghi nhận rõ ràng, xử lý đúng người và luôn giữ kết nối.</p>
          <button onClick={() => navigate("guide")}>
            Xem hướng dẫn <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="user-card">
          <span className="avatar">{auth.user.name.slice(0, 1)}</span>
          <div>
            <strong>{auth.user.name}</strong>
            <small>{roleLabel[auth.user.role]}</small>
          </div>
          <button onClick={logout} aria-label="Đăng xuất" title="Đăng xuất">
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      {mobile && (
        <button
          className="menu-shade"
          aria-label="Đóng menu"
          onClick={() => setMobile(false)}
        />
      )}
      <main>
        <header className="topbar">
          <button
            className="mobile-button icon"
            aria-label="Mở menu"
            onClick={() => setMobile(true)}
          >
            <Menu size={22} />
          </button>
          <span>
            Không gian làm việc <ChevronRight size={13} />{" "}
            <strong>{nav.find((n) => n.id === view)?.name}</strong>
          </span>
          <div>
            <span className="connected">
              <i /> {auth.demo ? "DEMO LOCAL" : "WORKSPACE"}
            </span>
            <span className="avatar small">{auth.user.name.slice(0, 1)}</span>
          </div>
        </header>
        <div className="content">
          <section className="page-heading">
            <div>
              <span className="eyebrow">
                {view === "overview"
                  ? "MỖI YÊU CẦU LÀ MỘT CƠ HỘI ĐỒNG HÀNH"
                  : "DEVDESK / IT SUPPORT"}
              </span>
              <h1>
                {view === "overview"
                  ? `Chào ${auth.user.name.split(" ").slice(-1)}, một ngày hiệu quả!`
                  : view === "tickets"
                    ? "Yêu cầu hỗ trợ"
                    : view === "users"
                      ? "Những người đồng hành"
                      : view === "settings"
                        ? "Tài khoản của bạn"
                        : "Làm việc tốt hơn cùng DevDesk"}
              </h1>
              <p>
                {view === "overview"
                  ? "Theo dõi tình hình hỗ trợ và những công việc cần bạn quan tâm."
                  : view === "tickets"
                    ? "Ghi nhận, phân công và giải quyết mọi vấn đề tại một nơi."
                    : view === "users"
                      ? "Tạo tài khoản và kiểm soát quyền truy cập của đội ngũ."
                      : view === "settings"
                        ? "Quản lý thông tin phiên và thay đổi mật khẩu đăng nhập."
                        : "Tìm hiểu quy trình xử lý để mọi yêu cầu đều được theo sát."}
              </p>
            </div>
            {["overview", "tickets"].includes(view) && (
              <button className="primary" onClick={() => setCreate(true)}>
                <Plus size={17} />
                Tạo yêu cầu
              </button>
            )}
            {view === "users" && (
              <button className="primary" onClick={() => setNewUser(true)}>
                <Plus size={17} />
                Thêm thành viên
              </button>
            )}
          </section>
          {error && (
            <div className="error global" role="alert">
              {error}
              <button onClick={() => setError("")} aria-label="Đóng thông báo">
                <X size={16} />
              </button>
            </div>
          )}
          {view === "overview" && (
            <>
              <div className="metrics">
                {[
                  {
                    name: "Tổng yêu cầu",
                    value: tickets.length,
                    icon: TicketIcon,
                    note: "Trong phạm vi quyền truy cập",
                    color: "blue",
                  },
                  {
                    name: "Đang cần xử lý",
                    value: active.length,
                    icon: Activity,
                    note: `${tickets.filter((t) => t.status === "open").length} yêu cầu mới tiếp nhận`,
                    color: "amber",
                  },
                  {
                    name: "Đã giải quyết",
                    value: resolved.length,
                    icon: CheckCheck,
                    note: "Bao gồm yêu cầu đã đóng",
                    color: "green",
                  },
                  {
                    name: "Tỷ lệ hoàn tất",
                    value: rate + "%",
                    icon: Clock,
                    note: "Đã giải quyết / tổng yêu cầu",
                    color: "purple",
                  },
                ].map((m) => (
                  <article className="metric" key={m.name}>
                    <div>
                      <span>{m.name}</span>
                      <i className={m.color}>
                        <m.icon size={18} />
                      </i>
                    </div>
                    <strong>
                      {typeof m.value === "number"
                        ? String(m.value).padStart(2, "0")
                        : m.value}
                    </strong>
                    <small>{m.note}</small>
                  </article>
                ))}
              </div>
              <div className="overview-grid">
                <section className="panel distribution">
                  <header>
                    <div>
                      <h2>Nhịp độ hỗ trợ</h2>
                      <p>Phân bổ theo trạng thái hiện tại</p>
                    </div>
                    <span className="pill">{tickets.length} yêu cầu</span>
                  </header>
                  <div className="donut-wrap">
                    <div
                      className="donut"
                      style={{
                        background: `conic-gradient(#7da1ff 0 ${rate}%,#26354b ${rate}% 100%)`,
                      }}
                    >
                      <div>
                        <strong>{rate}%</strong>
                        <span>HOÀN TẤT</span>
                      </div>
                    </div>
                    <div className="legend">
                      {Object.entries(statuses).map(([id, name], i) => (
                        <div key={id}>
                          <i
                            style={{
                              background: [
                                "#7da1ff",
                                "#aa98eb",
                                "#e5b16b",
                                "#79cdb0",
                                "#7e92b3",
                              ][i],
                            }}
                          />
                          <span>{name}</span>
                          <strong>
                            {tickets.filter((t) => t.status === id).length}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
                <section className="next-action">
                  <span className="pill">
                    <Sparkles size={13} /> WORK SMARTER
                  </span>
                  <h2>
                    Một quy trình rõ ràng.
                    <br />
                    Một đội ngũ vững vàng.
                  </h2>
                  <p>
                    {staff
                      ? `${active.filter((t) => t.assignee_id === auth.user.id).length} yêu cầu đang chờ bạn đồng hành. Hãy bắt đầu từ những vấn đề cần ưu tiên.`
                      : "Mô tả chi tiết vấn đề giúp đội IT tìm ra hướng xử lý nhanh hơn."}
                  </p>
                  <button
                    onClick={() => {
                      navigate("tickets");
                      if (staff) setMine(true);
                    }}
                  >
                    {staff ? "Xem việc của tôi" : "Theo dõi yêu cầu"}
                    <ArrowRight size={17} />
                  </button>
                  <div className="decor-circle" />
                  <Headphones className="decor-icon" size={90} />
                </section>
              </div>
            </>
          )}
          {["overview", "tickets"].includes(view) && (
            <section className="panel ticket-panel">
              <header>
                <div>
                  <h2>
                    {view === "overview"
                      ? "Yêu cầu gần đây"
                      : "Danh sách yêu cầu"}
                  </h2>
                  <p>
                    {view === "overview"
                      ? "Những cập nhật mới nhất trong không gian của bạn"
                      : "Tối đa 500 yêu cầu gần nhất · lọc trong danh sách đã tải"}
                  </p>
                </div>
                <div className="header-buttons">
                  <button
                    className="secondary"
                    onClick={() => void refresh()}
                    aria-label="Tải lại danh sách"
                  >
                    <RefreshCw size={15} />
                  </button>
                  <button className="secondary" onClick={exportCSV}>
                    <ArrowDownToLine size={15} />
                    Xuất CSV
                  </button>
                </div>
              </header>
              <div className="toolbar">
                <label className="search">
                  <Search size={16} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Tìm yêu cầu"
                    placeholder="Tìm theo mã, tiêu đề, người gửi…"
                  />
                </label>
                <label className="filter">
                  <Filter size={14} />
                  <select
                    aria-label="Lọc trạng thái"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="all">Mọi trạng thái</option>
                    {Object.entries(statuses).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <select
                  aria-label="Lọc ưu tiên"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="all">Mọi ưu tiên</option>
                  {Object.entries(priorities).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
                {staff && (
                  <button
                    className={mine ? "chip active" : "chip"}
                    onClick={() => setMine(!mine)}
                  >
                    Của tôi
                  </button>
                )}
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>YÊU CẦU</th>
                      <th>TRẠNG THÁI</th>
                      <th>ƯU TIÊN</th>
                      <th>PHỤ TRÁCH</th>
                      <th>CẬP NHẬT</th>
                      <th>
                        <span className="sr-only">Mở</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(view === "overview"
                      ? filtered.slice(0, 5)
                      : filtered
                    ).map((t) => (
                      <tr key={t.id}>
                        <td>
                          <button
                            className="ticket-title"
                            onClick={() => void open(t.id)}
                          >
                            <span>
                              DD-{String(t.id).padStart(4, "0")} <i>·</i>{" "}
                              {categories[t.category]}
                            </span>
                            <strong>{t.title}</strong>
                            <small>{t.requester_name}</small>
                          </button>
                        </td>
                        <td>
                          <span className={`status ${t.status}`}>
                            <i />
                            {statuses[t.status]}
                          </span>
                        </td>
                        <td>
                          <span className={`priority ${t.priority}`}>
                            <i />
                            {priorities[t.priority]}
                          </span>
                        </td>
                        <td>
                          <span className="assignee">
                            {t.assignee_name && (
                              <i>{t.assignee_name.slice(0, 1)}</i>
                            )}
                            {t.assignee_name || "Chưa phân công"}
                          </span>
                        </td>
                        <td className="muted">{date(t.updated_at)}</td>
                        <td>
                          <button
                            className="icon"
                            aria-label={`Mở DD-${t.id}`}
                            onClick={() => void open(t.id)}
                          >
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!filtered.length && (
                  <div className="empty">
                    <Search size={30} />
                    <h3>Chưa có yêu cầu phù hợp</h3>
                    <p>Thử thay đổi bộ lọc hoặc tạo yêu cầu đầu tiên.</p>
                  </div>
                )}
              </div>
              <div className="table-footer">
                <span>
                  Hiển thị{" "}
                  {view === "overview"
                    ? Math.min(5, filtered.length)
                    : filtered.length}{" "}
                  / {tickets.length} yêu cầu
                </span>
                {view === "overview" && (
                  <button onClick={() => navigate("tickets")}>
                    Xem tất cả <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </section>
          )}
          {view === "users" && (
            <section className="panel">
              <header>
                <div>
                  <h2>Thành viên workspace</h2>
                  <p>
                    Khóa tài khoản sẽ kết thúc các phiên đăng nhập của người đó.
                  </p>
                </div>
              </header>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>THÀNH VIÊN</th>
                      <th>VAI TRÒ</th>
                      <th>TRẠNG THÁI</th>
                      <th>THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                          <small className="block muted">{u.email}</small>
                        </td>
                        <td>{roleLabel[u.role]}</td>
                        <td>{u.active ? "Đang hoạt động" : "Đã khóa"}</td>
                        <td>
                          <button
                            className="secondary"
                            disabled={u.id === auth.user.id}
                            onClick={async () => {
                              try {
                                await api("/users/" + u.id, "PATCH", {
                                  active: !u.active,
                                });
                                await refresh();
                              } catch (e) {
                                setError((e as Error).message);
                              }
                            }}
                          >
                            {u.active ? "Khóa" : "Mở khóa"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {view === "guide" && (
            <div className="guide-grid">
              {[
                {
                  icon: TicketIcon,
                  title: "01. Gửi yêu cầu rõ ràng",
                  body: "Nêu vấn đề, thời điểm xuất hiện, ảnh hưởng và những bước bạn đã thử. Không gửi mật khẩu, mã xác thực hoặc API key trong mô tả.",
                },
                {
                  icon: Users,
                  title: "02. Phân công đúng người",
                  body: "Kỹ thuật viên chọn người phụ trách, nhóm vấn đề và ưu tiên. Yêu cầu mới cần được chuyển sang Đang xử lý trước khi giải quyết.",
                },
                {
                  icon: MessageSquare,
                  title: "03. Giữ kết nối",
                  body: "Dùng phản hồi công khai để trao đổi với người gửi. Ghi chú nội bộ chỉ xuất hiện với kỹ thuật viên và quản trị viên.",
                },
                {
                  icon: CheckCheck,
                  title: "04. Kết thúc có kiểm chứng",
                  body: "Sau khi kiểm tra kết quả, chuyển Đã giải quyết rồi Đã đóng. Nếu lỗi xuất hiện lại, kỹ thuật viên có thể mở lại yêu cầu.",
                },
                {
                  icon: Sparkles,
                  title: "05. AI cần bạn kiểm tra",
                  body: "AI chỉ gợi ý tóm tắt, phân loại và phản hồi. Bạn xem chính xác dữ liệu sắp gửi, xác nhận gửi và tự áp dụng kết quả sau khi kiểm tra.",
                },
                {
                  icon: BookOpen,
                  title: "06. Đọc tài liệu dự án",
                  body: "Bắt đầu bằng START_HERE_VI.md. Thư mục docs có đặc tả nghiệp vụ, sơ đồ dữ liệu, danh sách API, bài thực hành và kịch bản demo portfolio.",
                },
              ].map((g) => (
                <article className="panel guide-card" key={g.title}>
                  <span>
                    <g.icon size={23} />
                  </span>
                  <h2>{g.title}</h2>
                  <p>{g.body}</p>
                </article>
              ))}
            </div>
          )}
          {view === "settings" && (
            <section className="panel account-panel">
              <div className="account-info">
                <span className="avatar">{auth.user.name.slice(0, 1)}</span>
                <div>
                  <h2>{auth.user.name}</h2>
                  <p>
                    {auth.user.email} · {roleLabel[auth.user.role]}
                  </p>
                </div>
              </div>
              <h3>Thay đổi mật khẩu</h3>
              <p className="muted">
                Sau khi đổi, tất cả các phiên của bạn sẽ kết thúc.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget,
                    data = new FormData(form);
                  try {
                    await api("/auth/password", "POST", {
                      current: data.get("current"),
                      password: data.get("password"),
                    });
                    setAuth(null);
                    setToast("Đã đổi mật khẩu. Vui lòng đăng nhập lại.");
                  } catch (e) {
                    setError((e as Error).message);
                  }
                }}
              >
                <label>
                  Mật khẩu hiện tại
                  <input
                    name="current"
                    type="password"
                    autoComplete="current-password"
                    required
                    maxLength={128}
                  />
                </label>
                <label>
                  Mật khẩu mới
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    required
                  />
                </label>
                <button className="primary">
                  <LockKeyhole size={16} />
                  Đổi mật khẩu
                </button>
              </form>
            </section>
          )}
          <footer className="footer">
            <span>DevDesk — Built for people, powered by clarity.</span>
            <span>
              {auth.demo
                ? "Dữ liệu demo trên máy cá nhân"
                : "IT Support Workspace"}{" "}
              <span className="footer-dot" /> v1.0
            </span>
          </footer>
        </div>
      </main>
      {create && (
        <Dialog title="Tạo yêu cầu hỗ trợ" onClose={() => setCreate(false)}>
          <TicketForm
            onSubmit={async (data) => {
              const t = await api<Ticket>("/tickets", "POST", data);
              setCreate(false);
              await refresh();
              await open(t.id);
              setToast("Đã tạo yêu cầu hỗ trợ.");
            }}
          />
        </Dialog>
      )}
      {newUser && (
        <Dialog title="Thêm thành viên" onClose={() => setNewUser(false)}>
          <UserForm
            onSubmit={async (data) => {
              await api("/users", "POST", data);
              setNewUser(false);
              await refresh();
              setToast("Đã tạo thành viên.");
            }}
          />
        </Dialog>
      )}
      {selected && (
        <Dialog
          title={`DD-${String(selected.id).padStart(4, "0")}`}
          onClose={() => setSelected(null)}
        >
          <TicketDetail
            key={selected.id}
            ticket={selected}
            staff={staff}
            agents={agents}
            busy={busy}
            update={update}
            reload={async () => {
              await open(selected.id);
              await refresh();
            }}
            aiEnabled={auth.aiEnabled}
            notify={setToast}
          />
        </Dialog>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}
function TicketForm({
  onSubmit,
}: {
  onSubmit: (data: unknown) => Promise<void>;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        try {
          await onSubmit(data);
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="muted">Mô tả cụ thể để đội IT có thể bắt đầu hỗ trợ bạn.</p>
      <label>
        Tiêu đề
        <input
          name="title"
          minLength={5}
          maxLength={160}
          required
          placeholder="Ví dụ: Không kết nối được VPN sau cập nhật"
        />
      </label>
      <div className="form-grid">
        <label>
          Nhóm vấn đề
          <select name="category">
            {Object.entries(categories).map(([id, name]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ưu tiên
          <select name="priority" defaultValue="medium">
            {Object.entries(priorities).map(([id, name]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Mô tả vấn đề
        <textarea
          name="description"
          required
          minLength={15}
          maxLength={5000}
          rows={6}
          placeholder="Vấn đề bắt đầu khi nào? Có ảnh hưởng gì? Bạn đã thử cách nào?"
        />
      </label>
      <small className="muted">
        Không nhập mật khẩu hoặc thông tin bí mật.
      </small>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={busy}>
        {busy ? "Đang gửi…" : "Gửi yêu cầu"}
        <Send size={16} />
      </button>
    </form>
  );
}
function UserForm({
  onSubmit,
}: {
  onSubmit: (data: unknown) => Promise<void>;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Họ tên
        <input name="name" minLength={2} maxLength={80} required />
      </label>
      <label>
        Email
        <input name="email" type="email" required maxLength={200} />
      </label>
      <label>
        Mật khẩu ban đầu
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
        />
      </label>
      <label>
        Vai trò
        <select name="role" defaultValue="requester">
          <option value="requester">Người gửi yêu cầu</option>
          <option value="agent">Kỹ thuật viên</option>
          <option value="admin">Quản trị viên</option>
        </select>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={busy}>
        Tạo tài khoản <Plus size={16} />
      </button>
    </form>
  );
}
function TicketDetail({
  ticket: t,
  staff,
  agents,
  busy,
  update,
  reload,
  aiEnabled,
  notify,
}: {
  ticket: Ticket;
  staff: boolean;
  agents: { id: number; name: string }[];
  busy: boolean;
  update: (d: unknown) => Promise<void>;
  reload: () => Promise<void>;
  aiEnabled: boolean;
  notify: (s: string) => void;
}) {
  const [tab, setTab] = useState("comments"),
    [body, setBody] = useState(""),
    [internal, setInternal] = useState(false),
    [error, setError] = useState(""),
    [sending, setSending] = useState(false),
    [preview, setPreview] = useState(false),
    [result, setResult] = useState<{
      summary: string;
      category: string;
      priority: string;
      reply: string;
    } | null>(null);
  return (
    <div className="detail">
      <span className={`status ${t.status}`}>
        <i />
        {statuses[t.status]}
      </span>
      <h3>{t.title}</h3>
      <div className="detail-meta">
        {t.requester_name} <span>·</span> {date(t.created_at)} <span>·</span>{" "}
        Bản {t.version}
      </div>
      <p className="description">{t.description}</p>
      {staff && (
        <div className="detail-controls">
          <label>
            Chuyển trạng thái
            <select
              aria-label="Chuyển trạng thái"
              disabled={busy}
              value={t.status}
              onChange={(e) => void update({ status: e.target.value })}
            >
              <option value={t.status}>{statuses[t.status]}</option>
              {transitions[t.status].map((id) => (
                <option key={id} value={id}>
                  {statuses[id]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Phụ trách
            <select
              value={t.assignee_id || ""}
              disabled={busy}
              onChange={(e) =>
                void update({
                  assignee_id: e.target.value ? Number(e.target.value) : null,
                })
              }
            >
              <option value="">Chưa phân công</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ưu tiên
            <select
              value={t.priority}
              disabled={busy}
              onChange={(e) => void update({ priority: e.target.value })}
            >
              {Object.entries(priorities).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Nhóm
            <select
              value={t.category}
              disabled={busy}
              onChange={(e) => void update({ category: e.target.value })}
            >
              {Object.entries(categories).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {!staff && (
        <div className="muted">
          Phụ trách: {t.assignee_name || "Chưa phân công"} · Ưu tiên:{" "}
          {priorities[t.priority]}
        </div>
      )}
      {staff && (
        <div className="ai-panel">
          <div>
            <Sparkles size={18} />
            <strong>Trợ lý phân loại AI</strong>
            <span className="pill">
              {aiEnabled ? "TÙY CHỌN" : "CHƯA CẤU HÌNH"}
            </span>
          </div>
          <p>
            Gợi ý tóm tắt, nhóm vấn đề và bản nháp phản hồi. Bạn quyết định mọi
            thay đổi.
          </p>
          <button
            className="secondary"
            disabled={!aiEnabled || sending}
            onClick={() => setPreview(!preview)}
          >
            Xem dữ liệu trước khi gửi <ArrowRight size={14} />
          </button>
          {preview && (
            <div className="ai-preview">
              <strong>Dữ liệu sẽ gửi đến OpenAI</strong>
              <p>
                Chỉ tiêu đề và mô tả bên dưới. Không kèm tên người gửi, phản hồi
                hoặc ghi chú nội bộ. Kiểm tra và loại bỏ thông tin nhạy cảm khỏi
                nội dung trước khi sử dụng.
              </p>
              <pre>
                {JSON.stringify(
                  { title: t.title, description: t.description },
                  null,
                  2,
                )}
              </pre>
              <button
                className="primary"
                disabled={sending}
                onClick={async () => {
                  setSending(true);
                  setError("");
                  try {
                    setResult(
                      await api("/tickets/" + t.id + "/assist", "POST", {
                        consent: true,
                      }),
                    );
                    setPreview(false);
                  } catch (e) {
                    setError((e as Error).message);
                  } finally {
                    setSending(false);
                  }
                }}
              >
                {sending ? "Đang phân tích…" : "Đồng ý gửi cho AI"}
                <Sparkles size={15} />
              </button>
            </div>
          )}
          {result && (
            <div className="ai-result">
              <h4>Gợi ý cần kiểm tra</h4>
              <p>{result.summary}</p>
              <div className="ai-result-actions">
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() =>
                    void update({
                      category: result.category,
                      priority: result.priority,
                    })
                  }
                >
                  Áp dụng: {categories[result.category]} ·{" "}
                  {priorities[result.priority]}
                </button>
                <button
                  className="secondary"
                  onClick={() => {
                    setBody(result.reply);
                    setInternal(false);
                    notify("Đã đưa gợi ý vào ô soạn. Kiểm tra trước khi gửi.");
                  }}
                >
                  Đưa vào ô phản hồi
                </button>
                <button className="secondary" onClick={() => setResult(null)}>
                  Bỏ gợi ý
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <div className="tabs">
        <button
          className={tab === "comments" ? "active" : ""}
          onClick={() => setTab("comments")}
        >
          Trao đổi ({t.comments?.length || 0})
        </button>
        <button
          className={tab === "events" ? "active" : ""}
          onClick={() => setTab("events")}
        >
          Lịch sử xử lý
        </button>
      </div>
      {tab === "comments" ? (
        <>
          <div className="comments">
            {t.comments?.map((c) => (
              <article
                className={c.internal ? "comment internal" : "comment"}
                key={c.id}
              >
                <header>
                  <strong>{c.author_name}</strong>
                  {!!c.internal && (
                    <span>
                      <LockKeyhole size={11} /> Nội bộ
                    </span>
                  )}
                  <time>{date(c.created_at)}</time>
                </header>
                <p>{c.body}</p>
              </article>
            ))}
            {!t.comments?.length && (
              <p className="muted">
                Chưa có trao đổi. Bắt đầu cuộc trò chuyện bên dưới.
              </p>
            )}
          </div>
          <form
            className="comment-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setSending(true);
              setError("");
              try {
                await api("/tickets/" + t.id + "/comments", "POST", {
                  body,
                  internal,
                });
                setBody("");
                await reload();
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setSending(false);
              }
            }}
          >
            <label>
              Nội dung phản hồi
              <textarea
                rows={3}
                required
                maxLength={3000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Viết phản hồi…"
              />
            </label>
            <div>
              {staff && (
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={internal}
                    onChange={(e) => setInternal(e.target.checked)}
                  />
                  Ghi chú nội bộ
                </label>
              )}
              <button className="primary" disabled={sending}>
                Gửi {internal ? "nội bộ" : "phản hồi"}
                <Send size={14} />
              </button>
            </div>
          </form>
        </>
      ) : (
        <div className="events">
          {t.events?.map((e) => (
            <article key={e.id}>
              <i />
              <div>
                <strong>{e.actor_name}</strong>
                <p>{e.message}</p>
                <time>{date(e.created_at)}</time>
              </div>
            </article>
          ))}
          {!t.events?.length && (
            <p className="muted">
              Yêu cầu demo này chưa có thay đổi. Cập nhật trạng thái để xem lịch
              sử.
            </p>
          )}
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
