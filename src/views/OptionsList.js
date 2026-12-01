import { Observer } from "../observer/Observer.js";
import { escapeHtml } from "./format.js";

// A View (MVC) and an observer: a dropdown filled from a list.
// We use it twice: the client dropdown on the projects page (it listens to the ClientBook)
// and the project dropdown on the invoices page (it listens to the ProjectBook).
// "label" says what text to show for each item, "emptyText" what to show when the list is empty.
export class OptionsList extends Observer {
    constructor(selectId, label, emptyText) {
        super();
        this.select = document.getElementById(selectId);
        this.label = label;
        this.emptyText = emptyText;
    }

    update(items) {
        this.select.innerHTML = items.length
            ? items.map(i => '<option value="' + i.id + '">' + escapeHtml(this.label(i)) + "</option>").join("")
            : '<option value="">' + this.emptyText + "</option>";
    }
}
