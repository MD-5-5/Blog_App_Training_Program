const API_URL = "/api/blogs";

const form = document.querySelector("#blog-form");
const blogIdInput = document.querySelector("#blog-id");
const titleInput = document.querySelector("#title");
const authorInput = document.querySelector("#author");
const contentInput = document.querySelector("#content");
const submitBtn = document.querySelector("#submit-btn");
const cancelBtn = document.querySelector("#cancel-btn");
const refreshBtn = document.querySelector("#refresh-btn");
const statusEl = document.querySelector("#status");
const blogsEl = document.querySelector("#blogs");

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#dc2626" : "#667085";
};

const formatDate = (value) => {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const resetForm = () => {
  form.reset();
  blogIdInput.value = "";
  submitBtn.textContent = "Create Blog";
  cancelBtn.hidden = true;
};

const getPayload = () => ({
  title: titleInput.value.trim(),
  author: authorInput.value.trim(),
  content: contentInput.value.trim(),
});

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result;
};

const renderBlogs = (blogs) => {
  blogsEl.innerHTML = "";

  if (blogs.length === 0) {
    setStatus("No blogs yet. Create the first one.");
    return;
  }

  setStatus(`${blogs.length} blog${blogs.length === 1 ? "" : "s"} found`);

  blogs.forEach((blog) => {
    const article = document.createElement("article");
    article.className = "blog-card";

    const title = document.createElement("h3");
    title.textContent = blog.title;

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = `By ${blog.author} - ${formatDate(blog.createdAt)}`;

    const content = document.createElement("p");
    content.className = "content";
    content.textContent = blog.content;

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "secondary";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "danger";
    deleteBtn.textContent = "Delete";

    editBtn.addEventListener("click", () => {
      blogIdInput.value = blog._id;
      titleInput.value = blog.title;
      authorInput.value = blog.author;
      contentInput.value = blog.content;
      submitBtn.textContent = "Update Blog";
      cancelBtn.hidden = false;
      titleInput.focus();
    });

    deleteBtn.addEventListener("click", async () => {
      const shouldDelete = confirm(`Delete "${blog.title}"?`);

      if (!shouldDelete) {
        return;
      }

      try {
        await request(`${API_URL}/${blog._id}`, { method: "DELETE" });
        await loadBlogs();
      } catch (error) {
        setStatus(error.message, true);
      }
    });

    actions.append(editBtn, deleteBtn);
    article.append(title, meta, content, actions);
    blogsEl.appendChild(article);
  });
};

const loadBlogs = async () => {
  try {
    setStatus("Loading blogs...");
    const result = await request(API_URL);
    renderBlogs(result.data);
  } catch (error) {
    setStatus(error.message, true);
  }
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = blogIdInput.value;
  const payload = getPayload();
  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? "PUT" : "POST";

  try {
    await request(url, {
      method,
      body: JSON.stringify(payload),
    });
    resetForm();
    await loadBlogs();
  } catch (error) {
    setStatus(error.message, true);
  }
});

cancelBtn.addEventListener("click", resetForm);
refreshBtn.addEventListener("click", loadBlogs);

loadBlogs();
