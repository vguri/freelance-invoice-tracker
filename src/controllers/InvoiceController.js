// The Controller for the invoices page (MVC).
// It decides what each click means: it checks the input from the page
// and then calls the right method of the Model (the InvoiceBook).
// It doesn't touch the storage and never redraws: the InvoiceBook tells the tables itself.
export class InvoiceController {
    constructor(book) {
        this.book = book;
    }

    // "form" holds what the user filled in: the project, the dates, the billing type and the rates.
    createInvoice(form) {
        if (!form.projectId) {
            throw new Error("add a project first");
        }
        return this.book.create(form);
    }

    // The button says "SENT" or "PAID". The invoice's state decides if the move is allowed.
    changeStatus(invoiceId, newStatus) {
        return this.book.changeStatus(invoiceId, newStatus);
    }

    // A late fee has to be a number bigger than 0.
    applyLateFee(invoiceId, amount) {
        if (isNaN(amount) || amount <= 0) {
            throw new Error("invalid late fee");
        }
        return this.book.applyLateFee(invoiceId, amount);
    }

    // A discount has to be a number from 0 to 100.
    applyDiscount(invoiceId, percent) {
        if (isNaN(percent) || percent < 0 || percent > 100) {
            throw new Error("invalid discount");
        }
        return this.book.applyDiscount(invoiceId, percent);
    }

    // "today" comes from the date field on the page, so we can test with any date.
    runOverdueCheck(today) {
        if (isNaN(today)) {
            throw new Error("pick a date first");
        }
        return this.book.runOverdueCheck(today);
    }
}
