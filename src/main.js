// The starting point of the app. Every page (clients.html, projects.html, invoices.html)
// loads this same file, and each part below only runs on the page that has its form.
//
// MVC: this file creates the Models, the Views and the Controllers and connects them once.
// After that, a click goes: the page reports it here -> the Controller decides -> the Model changes
// and tells its Views (Observer). This file never draws a table itself.
//
// It is also the one place where the objects are created (Dependency Inversion):
// one storage, the factories, the three Models, the three Controllers.
import { LocalStorageHandler } from "./LocalStorageHandler.js";
import { ClientFactory } from "./factories/ClientFactory.js";
import { ProjectFactory } from "./factories/ProjectFactory.js";
import { InvoiceFactory } from "./factories/InvoiceFactory.js";
import { ClientBook } from "./models/ClientBook.js";
import { ProjectBook } from "./models/ProjectBook.js";
import { InvoiceBook } from "./models/InvoiceBook.js";
import { ClientController } from "./controllers/ClientController.js";
import { ProjectController } from "./controllers/ProjectController.js";
import { InvoiceController } from "./controllers/InvoiceController.js";
import { ClientTable } from "./views/ClientTable.js";
import { ProjectTable } from "./views/ProjectTable.js";
import { OptionsList } from "./views/OptionsList.js";
import { AllInvoicesTable } from "./views/AllInvoicesTable.js";
import { StatusTable } from "./views/StatusTable.js";
import { euro } from "./views/format.js";

// One storage object, shared by the factories and the Models.
const storage = new LocalStorageHandler("freelance-invoice-tracker");

// The Models (MVC). Each one gets the storage and its factory.
const clientBook = new ClientBook(storage, new ClientFactory(storage));
const projectBook = new ProjectBook(storage, new ProjectFactory(storage));
const invoiceBook = new InvoiceBook(storage, new InvoiceFactory(storage));

// The Controllers (MVC). Each one only knows its Model.
const clientController = new ClientController(clientBook);
const projectController = new ProjectController(projectBook);
const invoiceController = new InvoiceController(invoiceBook);

// ---------- small helpers ----------

// Shows a green (ok) or red (error) message at the top of the page.
function showMessage(text, ok) {
    const box = document.getElementById("message");
    box.textContent = text;
    box.className = "message " + (ok ? "ok" : "error");
}

// Runs one user action. If the controller or the model throws an error, it is shown on the page.
function run(action) {
    try {
        return action();
    } catch (e) {
        showMessage(e.message, false);
        return undefined;
    }
}

// A date as "2026-11-22", the format the date fields use.
function dateText(date) {
    return date.toISOString().slice(0, 10);
}

// Reads a number field. An empty field counts as 0.
function num(id) {
    return Number(document.getElementById(id).value) || 0;
}

// ---------- clients.html ----------
const clientForm = document.getElementById("client-form");
if (clientForm) {
    // The View listens to the Model.
    clientBook.subscribe(new ClientTable("client-list"));

    // The page reports the click; the Controller decides; the ClientBook redraws the table.
    clientForm.addEventListener("submit", e => {
        e.preventDefault();
        const name = document.getElementById("client-name").value;
        const email = document.getElementById("client-email").value;
        const client = run(() => clientController.createClient(name, email));
        if (client) {
            showMessage("Client \"" + client.name + "\" added.", true);
            clientForm.reset();
        }
    });

    // First drawing when the page opens.
    clientBook.refresh();
}

// ---------- projects.html ----------
const projectForm = document.getElementById("project-form");
if (projectForm) {
    // The client dropdown listens to the clients, the table listens to the projects.
    clientBook.subscribe(new OptionsList("project-client", c => c.name, "Add a client first"));
    projectBook.subscribe(new ProjectTable("project-list"));

    projectForm.addEventListener("submit", e => {
        e.preventDefault();
        const clientId = document.getElementById("project-client").value;
        const name = document.getElementById("project-name").value;
        const project = run(() => projectController.createProject(name, clientId));
        if (project) {
            showMessage("Project \"" + project.name + "\" added for " + project.client.name + ".", true);
            document.getElementById("project-name").value = "";
        }
    });

    clientBook.refresh();
    projectBook.refresh();
}

// ---------- invoices.html ----------
const invoiceForm = document.getElementById("invoice-form");
if (invoiceForm) {
    // The project dropdown listens to the ProjectBook.
    projectBook.subscribe(new OptionsList("inv-project", p => p.name + " (" + p.client.name + ")", "Add a project first"));

    // The three tables subscribe to the InvoiceBook (Observer).
    // From now on they redraw themselves every time the invoices change.
    invoiceBook.subscribe(new AllInvoicesTable("invoice-list"));
    invoiceBook.subscribe(new StatusTable("overdue-list", "OVERDUE"));
    invoiceBook.subscribe(new StatusTable("paid-list", "PAID"));

    const typeSelect = document.getElementById("inv-type");

    // Default dates: issued today, due in 14 days.
    document.getElementById("inv-issue").value = dateText(new Date());
    document.getElementById("inv-due").value = dateText(new Date(Date.now() + 14 * 86400000));
    document.getElementById("today").value = dateText(new Date());

    // Show only the rate fields for the chosen billing type.
    typeSelect.addEventListener("change", () => {
        for (const type of ["HOURLY", "FIXED", "RETAINER"]) {
            document.getElementById("fields-" + type).classList.toggle("hidden", type !== typeSelect.value);
        }
    });

    // Create invoice: everything from the form goes to the Controller in one object.
    invoiceForm.addEventListener("submit", e => {
        e.preventDefault();
        const form = {
            projectId: Number(document.getElementById("inv-project").value),
            issueDate: document.getElementById("inv-issue").value,
            dueDate: document.getElementById("inv-due").value,
            billingType: typeSelect.value,
            hourlyRate: num("inv-rate"),
            hoursLogged: num("inv-hours"),
            fixedAmount: num("inv-fixed"),
            monthlyRate: num("inv-monthly"),
            months: num("inv-months")
        };
        const invoice = run(() => invoiceController.createInvoice(form));
        if (invoice) {
            showMessage("Invoice #" + invoice.id + " created as DRAFT.", true);
        }
    });

    // Check overdue, with the date from the page.
    document.getElementById("overdue-form").addEventListener("submit", e => {
        e.preventDefault();
        const today = new Date(document.getElementById("today").value);
        if (run(() => invoiceController.runOverdueCheck(today))) {
            showMessage("Overdue check done.", true);
        }
    });

    // The buttons inside the table. One listener for all of them:
    // data-act says which button it was, data-id which invoice.
    document.getElementById("invoice-list").addEventListener("click", e => {
        const button = e.target.closest("button");
        if (!button) return;
        const id = Number(button.dataset.id);
        const act = button.dataset.act;
        if (act === "SENT" || act === "PAID") {
            const invoice = run(() => invoiceController.changeStatus(id, act));
            if (invoice) showMessage("Invoice #" + id + " is now " + invoice.status + ".", true);
        } else if (act === "fee") {
            const raw = document.getElementById("fee-" + id).value;
            const amount = raw === "" ? NaN : Number(raw);
            const total = run(() => invoiceController.applyLateFee(id, amount));
            if (total !== undefined) showMessage("Late fee added. New total: " + euro(total) + ".", true);
        } else if (act === "discount") {
            const raw = document.getElementById("disc-" + id).value;
            const percent = raw === "" ? NaN : Number(raw);
            const total = run(() => invoiceController.applyDiscount(id, percent));
            if (total !== undefined) showMessage("Discount applied. New total: " + euro(total) + ".", true);
        }
    });

    // First drawing when the page opens.
    projectBook.refresh();
    invoiceBook.refresh();
}
