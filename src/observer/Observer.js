// The Observer role in the Observer pattern.
// Every View that wants to hear about changes (the tables and the dropdowns) extends this class
// and writes its own update(). A Subject only calls update(),
// so it doesn't need to know which kind of View it is talking to.
export class Observer {
    update(items) {
        throw new Error("update() is not written for this observer");
    }
}
