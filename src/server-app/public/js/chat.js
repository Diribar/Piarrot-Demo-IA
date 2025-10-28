// DOM element references
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const exampleButtons = document.querySelectorAll(".example-btn");
const sendButton = document.getElementById("send-button");

// Event listeners
chatForm.addEventListener("submit", handleSubmit);
exampleButtons.forEach((btn) =>
  btn.addEventListener("click", handleExampleClick)
);

/**
 * Handle form submission
 */
async function handleSubmit(e) {
  e.preventDefault();
  const query = userInput.value.trim();

  if (!query) return;

  await sendQuery(query);
}

/**
 * Handle example button clicks
 */
function handleExampleClick(e) {
  const query = e.target.getAttribute("data-query");
  if (query) {
    userInput.value = query;
    userInput.focus();
    sendQuery(query);
  }
}

/**
 * Send query to the API and handle response
 */
async function sendQuery(query) {
  // Disable input while processing
  userInput.disabled = true;
  sendButton.disabled = true;

  // Add user message to chat
  addUserMessage(query);

  // Clear input field
  userInput.value = "";

  // Show loading indicator
  const loadingId = addLoadingIndicator();

  try {
    // Make API request
    const response = await fetch("/api/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    // Remove loading indicator
    removeLoadingIndicator(loadingId);

    // Parse response
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to process query");
    }

    // Add assistant response to chat
    addAssistantMessage(data.answer, data.data, data.visualizationType);
  } catch (error) {
    console.error("Error sending query:", error);
    removeLoadingIndicator(loadingId);
    addErrorMessage(
      error.message || "Failed to process your query. Please try again."
    );
  } finally {
    // Re-enable input
    userInput.disabled = false;
    sendButton.disabled = false;
    userInput.focus();
  }
}

/**
 * Add user message to chat
 */
function addUserMessage(message) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message user-message";
  messageDiv.innerHTML = `
    <div class="message-content">
      <p>${escapeHtml(message)}</p>
    </div>
  `;
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Add assistant message to chat with optional data visualization
 */
function addAssistantMessage(answer, data, visualizationType) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message assistant-message";

  let contentHtml = `<p>${escapeHtml(answer)}</p>`;

  // Add data visualization if present
  if (data) {
    if (visualizationType === "table") {
      contentHtml += renderTable(data);
    } else if (visualizationType === "card") {
      contentHtml += renderCards(data);
    } else if (visualizationType === "list") {
      contentHtml += renderList(data);
    } else {
      // Default: show as JSON
      contentHtml += `<pre>${JSON.stringify(data, null, 2)}</pre>`;
    }
  }

  messageDiv.innerHTML = `<div class="message-content">${contentHtml}</div>`;
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Add error message to chat
 */
function addErrorMessage(message) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message error-message";
  messageDiv.innerHTML = `
    <div class="message-content">
      <p>❌ ${escapeHtml(message)}</p>
    </div>
  `;
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

/**
 * Add loading indicator
 */
function addLoadingIndicator() {
  const loadingId = "loading-" + Date.now();
  const loadingDiv = document.createElement("div");
  loadingDiv.id = loadingId;
  loadingDiv.className = "message assistant-message loading-message";
  loadingDiv.innerHTML = `
    <div class="message-content">
      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
  chatMessages.appendChild(loadingDiv);
  scrollToBottom();
  return loadingId;
}

/**
 * Remove loading indicator
 */
function removeLoadingIndicator(loadingId) {
  const loadingDiv = document.getElementById(loadingId);
  if (loadingDiv) {
    loadingDiv.remove();
  }
}

/**
 * Scroll chat to bottom
 */
function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Render data as HTML table
 */
function renderTable(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return "<p>No data to display</p>";
  }

  const headers = Object.keys(data[0]);

  let tableHtml =
    '<div class="data-table-container"><table class="data-table">';

  // Table header
  tableHtml += "<thead><tr>";
  headers.forEach((header) => {
    tableHtml += `<th>${escapeHtml(formatHeader(header))}</th>`;
  });
  tableHtml += "</tr></thead>";

  // Table body
  tableHtml += "<tbody>";
  data.forEach((row) => {
    tableHtml += "<tr>";
    headers.forEach((header) => {
      const value = row[header];
      tableHtml += `<td>${escapeHtml(formatValue(header, value))}</td>`;
    });
    tableHtml += "</tr>";
  });
  tableHtml += "</tbody>";

  tableHtml += "</table></div>";
  return tableHtml;
}

/**
 * Render data as cards
 */
function renderCards(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return "<p>No data to display</p>";
  }

  let cardsHtml = '<div class="cards-container">';

  data.forEach((item) => {
    cardsHtml += '<div class="data-card">';
    Object.entries(item).forEach(([key, value]) => {
      cardsHtml += `
        <div class="card-row">
          <span class="card-label">${escapeHtml(formatHeader(key))}:</span>
          <span class="card-value">${escapeHtml(formatValue(key, value))}</span>
        </div>
      `;
    });
    cardsHtml += "</div>";
  });

  cardsHtml += "</div>";
  return cardsHtml;
}

/**
 * Render data as list
 */
function renderList(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return "<p>No data to display</p>";
  }

  let listHtml = '<ul class="data-list">';

  data.forEach((item) => {
    if (typeof item === "string") {
      listHtml += `<li>${escapeHtml(item)}</li>`;
    } else {
      const entries = Object.entries(item);
      const displayText = entries
        .map(
          ([key, value]) => `${formatHeader(key)}: ${formatValue(key, value)}`
        )
        .join(", ");
      listHtml += `<li>${escapeHtml(displayText)}</li>`;
    }
  });

  listHtml += "</ul>";
  return listHtml;
}

/**
 * Format header text (convert camelCase to Title Case)
 */
function formatHeader(text) {
  return text
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Format value based on type and key name
 */
function formatValue(key, value) {
  if (value === null || value === undefined) {
    return "N/A";
  }

  const keyLower = key.toLowerCase();

  // Format currency
  if (
    keyLower.includes("price") ||
    keyLower.includes("revenue") ||
    keyLower.includes("total") ||
    keyLower.includes("amount")
  ) {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      return `$${num.toFixed(2)}`;
    }
  }

  // Format dates
  if (keyLower.includes("date") || keyLower.includes("time")) {
    try {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      }
    } catch (e) {
      // Not a valid date, return as is
    }
  }

  // Format numbers with decimals
  if (typeof value === "number") {
    return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  return String(value);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
