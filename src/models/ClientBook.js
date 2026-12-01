import { Subject } from "../observer/Subject.js";

// The Model for clients (MVC). It is the only place that reads the clients from storage,
// and it tells its Views (the client table, the client dropdown) every time the list changes.
// New clients are made by the ClientFactory (Factory Method).
export class ClientBook extends Subject {
    constructor(store, factory) {
        super();
        this.store = store;
        this.factory = factory;
    }

    list() {
        return this.store.load().clients;
    }

    add(name, email) {
        const client = this.factory.add({ name, email });
        this.refresh();
        return client;
    }

    // Tells every View the current list. main.js calls it once when the page opens.
    refresh() {
        this.notify(this.list());
    }
}
