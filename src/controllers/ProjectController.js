// The Controller for the projects page (MVC).
// It turns the chosen client into a number and calls the Model.
// The ProjectBook tells the Views when the list changes.
export class ProjectController {
    constructor(book) {
        this.book = book;
    }

    createProject(name, clientIdText) {
        const clientId = Number(clientIdText);
        if (!clientId) {
            throw new Error("add a client first");
        }
        return this.book.add(name.trim(), clientId);
    }
}
