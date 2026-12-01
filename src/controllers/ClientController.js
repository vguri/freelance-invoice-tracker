// The Controller for the clients page (MVC).
// It decides what the user's input means (it trims the spaces) and calls the Model.
// It doesn't read or save anything itself and never draws on the page:
// the ClientBook tells the Views when the list changes.
export class ClientController {
    constructor(book) {
        this.book = book;
    }

    createClient(name, email) {
        return this.book.add(name.trim(), email.trim());
    }
}
