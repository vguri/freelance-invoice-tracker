import { Observer } from "../observer/Observer.js";
import { escapeHtml } from "./format.js";

// A View (MVC) and an observer of the ProjectBook: the table of projects.
export class ProjectTable extends Observer {
    constructor(tbodyId) {
        super();
        this.tbody = document.getElementById(tbodyId);
    }

    update(projects) {
        const rows = projects.map(p =>
            "<tr><td>" + p.id + "</td><td>" + escapeHtml(p.name) + "</td><td>" + escapeHtml(p.client.name) + "</td></tr>");
        this.tbody.innerHTML = rows.join("") || '<tr><td colspan="3" class="muted">No projects yet.</td></tr>';
    }
}
