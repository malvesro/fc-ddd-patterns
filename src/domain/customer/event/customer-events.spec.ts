import EventDispatcher from "../../@shared/event/event-dispatcher";
import CustomerCreatedEvent from "./customer-created.event";
import CustomerAddressChangedEvent from "./customer-address-changed.event";
import EnviaConsoleLog1Handler from "./handler/envia-console-log-1.handler";
import EnviaConsoleLog2Handler from "./handler/envia-console-log-2.handler";
import EnviaConsoleLogHandler from "./handler/envia-console-log.handler";

describe("Customer Domain Events tests", () => {
  it("should register, unregister and notify CustomerCreatedEvent handlers", () => {
    const eventDispatcher = new EventDispatcher();
    const handler1 = new EnviaConsoleLog1Handler();
    const handler2 = new EnviaConsoleLog2Handler();

    const spyHandler1 = jest.spyOn(handler1, "handle");
    const spyHandler2 = jest.spyOn(handler2, "handle");
    const spyConsoleLog = jest.spyOn(console, "log").mockImplementation(() => {});

    eventDispatcher.register("CustomerCreatedEvent", handler1);
    eventDispatcher.register("CustomerCreatedEvent", handler2);

    expect(eventDispatcher.getEventHandlers["CustomerCreatedEvent"]).toBeDefined();
    expect(eventDispatcher.getEventHandlers["CustomerCreatedEvent"].length).toBe(2);

    const customerCreatedEvent = new CustomerCreatedEvent({
      id: "123",
      name: "John Doe",
    });

    eventDispatcher.notify(customerCreatedEvent);

    expect(spyHandler1).toHaveBeenCalledWith(customerCreatedEvent);
    expect(spyHandler2).toHaveBeenCalledWith(customerCreatedEvent);
    expect(spyConsoleLog).toHaveBeenCalledWith(
      "Esse é o primeiro console.log do evento: CustomerCreated"
    );
    expect(spyConsoleLog).toHaveBeenCalledWith(
      "Esse é o segundo console.log do evento: CustomerCreated"
    );

    spyConsoleLog.mockRestore();
  });

  it("should register, unregister and notify CustomerAddressChangedEvent handler", () => {
    const eventDispatcher = new EventDispatcher();
    const handler = new EnviaConsoleLogHandler();

    const spyHandler = jest.spyOn(handler, "handle");
    const spyConsoleLog = jest.spyOn(console, "log").mockImplementation(() => {});

    eventDispatcher.register("CustomerAddressChangedEvent", handler);

    expect(eventDispatcher.getEventHandlers["CustomerAddressChangedEvent"]).toBeDefined();
    expect(eventDispatcher.getEventHandlers["CustomerAddressChangedEvent"].length).toBe(1);

    const customerAddressChangedEvent = new CustomerAddressChangedEvent({
      id: "123",
      nome: "John Doe",
      endereco: "Street 1, 100",
    });

    eventDispatcher.notify(customerAddressChangedEvent);

    expect(spyHandler).toHaveBeenCalledWith(customerAddressChangedEvent);
    expect(spyConsoleLog).toHaveBeenCalledWith(
      "Endereço do cliente: 123, John Doe alterado para: Street 1, 100"
    );

    spyConsoleLog.mockRestore();
  });
});
