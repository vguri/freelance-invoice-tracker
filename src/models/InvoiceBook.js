import { Subject } from "../observer/Subject.js";
import { Invoice } from "./Invoice.js";
import { stateFromName } from "./states/stateFromName.js";
import { billingFromData } from "./billing/billingFromData.js";

// The Model for invoices (MVC), and the Subject of the Observer pattern.
// It loads and saves the invoices, asks each Invoice to do the work
// (its state decides if a move is allowed, its billing computes the total),
// and after every change it tells the three tables itself.
// The InvoiceController only decides what a click means and calls these methods.
export class InvoiceBook extends Subject {
    constructor(store, factory) {
        super();
        this.store = store;
        this.factory = factory;
    }

    // localStorage only gives back plain data, without the Invoice methods.
    // This turns a saved invoice back into a real Invoice object,
    // and gives it back its state object (from the saved status name)
    // and its billing object (with any fee or discount wrapped around it).
    toInvoice(plain) {
        const invoice = Object.assign(Object.create(Invoice.prototype), plain);
        invoice.setState(stateFromName(plain.status));
        // Invoices saved before Strategy have no "billing" yet, only the old rate fields,
        // so for those we build the billing from the invoice itself.
        invoice.billing = billingFromData(plain.billing || plain);
        return invoice;
    }

    // Loads everything and turns the saved invoices back into Invoice objects.
    loadData() {
        const data = this.store.load();
        data.invoices = data.invoices.map(i => this.toInvoice(i));
        return data;
    }

    findInvoice(data, invoiceId) {
        const invoice = data.invoices.find(i => i.id === invoiceId);
        if (!invoice) {
            throw new Error("invoice not found");
        }
        return invoice;
    }

    // Saves, then tells every table (Observer). Every change ends here.
    saveAndNotify(data) {
        this.store.save(data);
        this.notify(data.invoices);
    }

    list() {
        return this.loadData().invoices;
    }

    // Tells every table the current invoices. main.js calls it once when the page opens.
    refresh() {
        this.notify(this.list());
    }

    // The InvoiceFactory makes the Invoice and saves it (Factory Method).
    create(form) {
        const invoice = this.factory.add(form);
        this.refresh();
        return invoice;
    }

    // The invoice's state decides if the move is allowed. If it is not,
    // it throws an error and nothing is saved.
    changeStatus(invoiceId, newStatus) {
        const data = this.loadData();
        const invoice = this.findInvoice(data, invoiceId);
        invoice.changeStatus(newStatus);
        this.saveAndNotify(data);
        return invoice;
    }

    applyLateFee(invoiceId, amount) {
        const data = this.loadData();
        const invoice = this.findInvoice(data, invoiceId);
        invoice.applyLateFee(amount);
        this.saveAndNotify(data);
        return invoice.calculateTotal();
    }

    applyDiscount(invoiceId, percent) {
        const data = this.loadData();
        const invoice = this.findInvoice(data, invoiceId);
        invoice.applyDiscount(percent);
        this.saveAndNotify(data);
        return invoice.calculateTotal();
    }

    // Asks every invoice if it is late. Only a SENT invoice past its due date moves to OVERDUE.
    runOverdueCheck(today) {
        const data = this.loadData();
        for (const invoice of data.invoices) {
            invoice.checkOverdue(today);
        }
        this.saveAndNotify(data);
        return data.invoices;
    }
}
