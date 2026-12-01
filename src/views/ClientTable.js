import { Observer } from "../observer/Observer.js";
import { escapeHtml } from "./format.js";

// A View (MVC) and an observer of the ClientBook: the table of clients.
// It only shows the clients. It redraws when the ClientBook tells it.
export class ClientTable extends Observer {
    constructor(tbodyId) {
        super();
        this.tbody = document.getElementById(tbodyId);
    }

    update(clients) {
        const rows = clients.map(c =>
            "<tr><td>" + c.id + "</td><td>" + escapeHtml(c.name) + "</td><td>" + escapeHtml(c.email) + "</td></tr>");
        this.tbody.innerHTML = rows.join("") || '<tr><td colspan="3" class="muted">No clients yet.</td></tr>';
    }
}
