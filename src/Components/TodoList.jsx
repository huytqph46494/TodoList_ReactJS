import React, { useEffect, useState } from "react";

const API = "https://api-class-o1lo.onrender.com/api/v1/todos";

function TodoList() {
  const [todos, setTodos] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [sortOrder, setSortOrder] = useState(""); // "" = no sort, "asc", "desc"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [page, search, priority, sortOrder]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      let url = `${API}?_page=${page}&_limit=${limit}`;
      if (search) url += `&q=${encodeURIComponent(search)}`;
      if (priority) url += `&priority=${priority.toLowerCase()}`; // giả sử API dùng lowercase
      if (sortOrder) url += `&_sort=priority&_order=${sortOrder}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      setTodos(data.data || []);
    } catch (err) {
      setError(err.message || "Không thể tải dữ liệu");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (todo) => {
    if (todo.completed) return "Hoàn thành";

    if (!todo.dueDate) return "Đang thực hiện";

    const due = new Date(todo.dueDate);
    if (isNaN(due.getTime())) return "Đang thực hiện"; // invalid date

    const now = new Date();
    return due < now ? "Quá hạn" : "Đang thực hiện";
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // reset page khi search thay đổi
  };

  const handlePriorityChange = (e) => {
    setPriority(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setPage(1);
  };

  return (
    <div className="container">
      <h1>Todo List</h1>

      {/* Filter */}
      <div className="controls">
        <input
          placeholder="Tìm kiếm..."
          value={search}
          onChange={handleSearchChange}
        />

        <select value={priority} onChange={handlePriorityChange}>
          <option value="">All priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <select value={sortOrder} onChange={handleSortChange}>
          <option value="">No sort</option>
          <option value="asc">Priority ↑ (Low to High)</option>
          <option value="desc">Priority ↓ (High to Low)</option>
        </select>
      </div>

      {loading && <p>Đang tải...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* List */}
      <ul className="todo-list">
        {todos.length === 0 && !loading && !error ? (
          <p>Không có công việc nào</p>
        ) : (
          todos.map((t) => (
            <li key={t._id} className="card">
              <h3>{t.title || t.name || "Không có tiêu đề"}</h3>
              <p>Priority: {t.priority || "N/A"}</p>
              <p>Status: {getStatus(t)}</p>
              {t.dueDate && (
                <p>Hạn: {new Date(t.dueDate).toLocaleDateString("vi-VN")}</p>
              )}
            </li>
          ))
        )}
      </ul>

      {/* Pagination - tạm ẩn Next nếu nghi ngờ hết data (vì không có total) */}
      <div className="pagination">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1 || loading}
        >
          Prev
        </button>
        <span>Trang {page}</span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={todos.length < limit || loading} // heuristic: nếu trả ít hơn limit → có thể hết
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default TodoList;
