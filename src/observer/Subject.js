// The Subject role in the Observer pattern.
// Every Model that has observers (ClientBook, ProjectBook, InvoiceBook) extends this class.
// It keeps the list of observers and, when the Model changes, calls update() on each one.
// This is the Model -> View arrow of MVC: the Model tells the Views, the Controller doesn't.
export class Subject {
    constructor() {
        this.observers = [];
    }

    subscribe(observer) {
        this.observers.push(observer);
    }

    unsubscribe(observer) {
        this.observers = this.observers.filter(o => o !== observer);
    }

    // Gives the new list to every observer (push model).
    notify(items) {
        for (const observer of this.observers) {
            observer.update(items);
        }
    }
}
