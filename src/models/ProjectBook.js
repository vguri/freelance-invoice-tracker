import { Subject } from "../observer/Subject.js";

// The Model for projects (MVC). It reads the projects from storage
// and tells its Views (the project table, the project dropdown) every time the list changes.
// New projects are made by the ProjectFactory (Factory Method).
export class ProjectBook extends Subject {
    constructor(store, factory) {
        super();
        this.store = store;
        this.factory = factory;
    }

    list() {
        return this.store.load().projects;
    }

    add(name, clientId) {
        const project = this.factory.add({ name, clientId });
        this.refresh();
        return project;
    }

    refresh() {
        this.notify(this.list());
    }
}
