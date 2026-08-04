import { Sequelize } from "sequelize-typescript";
import Order from "../../../../domain/checkout/entity/order";
import OrderItem from "../../../../domain/checkout/entity/order_item";
import Customer from "../../../../domain/customer/entity/customer";
import Address from "../../../../domain/customer/value-object/address";
import Product from "../../../../domain/product/entity/product";
import CustomerModel from "../../../customer/repository/sequelize/customer.model";
import CustomerRepository from "../../../customer/repository/sequelize/customer.repository";
import ProductModel from "../../../product/repository/sequelize/product.model";
import ProductRepository from "../../../product/repository/sequelize/product.repository";
import OrderItemModel from "./order-item.model";
import OrderModel from "./order.model";
import OrderRepository from "./order.repository";

describe("Order repository test", () => {
  let sequelize: Sequelize;

  beforeEach(async () => {
    sequelize = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
      sync: { force: true },
    });

    await sequelize.addModels([
      CustomerModel,
      OrderModel,
      OrderItemModel,
      ProductModel,
    ]);
    await sequelize.sync();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  // Helper para criar customer + product + order no banco
  async function createBaseOrder(
    orderId: string,
    customerId: string,
    productId: string
  ) {
    const customerRepository = new CustomerRepository();
    const customer = new Customer(customerId, `Customer ${customerId}`);
    const address = new Address("Street 1", 1, "Zipcode 1", "City 1");
    customer.changeAddress(address);
    await customerRepository.create(customer);

    const productRepository = new ProductRepository();
    const product = new Product(productId, `Product ${productId}`, 10);
    await productRepository.create(product);

    const orderItem = new OrderItem("i-" + orderId, product.name, product.price, product.id, 2);
    const order = new Order(orderId, customerId, [orderItem]);

    const orderRepository = new OrderRepository();
    await orderRepository.create(order);

    return { order, orderItem, product, orderRepository };
  }

  it("should create a new order", async () => {
    const customerRepository = new CustomerRepository();
    const customer = new Customer("123", "Customer 1");
    const address = new Address("Street 1", 1, "Zipcode 1", "City 1");
    customer.changeAddress(address);
    await customerRepository.create(customer);

    const productRepository = new ProductRepository();
    const product = new Product("123", "Product 1", 10);
    await productRepository.create(product);

    const orderItem = new OrderItem(
      "1",
      product.name,
      product.price,
      product.id,
      2
    );

    const order = new Order("123", "123", [orderItem]);

    const orderRepository = new OrderRepository();
    await orderRepository.create(order);

    const orderModel = await OrderModel.findOne({
      where: { id: order.id },
      include: ["items"],
    });

    expect(orderModel.toJSON()).toStrictEqual({
      id: "123",
      customer_id: "123",
      total: order.total(),
      items: [
        {
          id: orderItem.id,
          name: orderItem.name,
          price: orderItem.price,
          quantity: orderItem.quantity,
          order_id: "123",
          product_id: "123",
        },
      ],
    });
  });

  it("should update an order", async () => {
    // --- Arrange ---
    const { order, product, orderRepository } = await createBaseOrder(
      "order-1",
      "customer-1",
      "product-1"
    );

    // Cria um segundo produto para usar no item atualizado
    const productRepository = new ProductRepository();
    const product2 = new Product("product-2", "Product 2", 50);
    await productRepository.create(product2);

    // --- Act ---
    // Substitui o item do pedido por um novo com preço diferente
    const updatedItem = new OrderItem(
      "i-order-1-v2",
      product2.name,
      product2.price,
      product2.id,
      3
    );
    const updatedOrder = new Order(order.id, order.customerId, [updatedItem]);
    await orderRepository.update(updatedOrder);

    // --- Assert ---
    const orderModel = await OrderModel.findOne({
      where: { id: order.id },
      include: ["items"],
    });

    expect(orderModel.toJSON()).toStrictEqual({
      id: "order-1",
      customer_id: "customer-1",
      total: updatedOrder.total(),
      items: [
        {
          id: "i-order-1-v2",
          name: "Product 2",
          price: 50,
          quantity: 3,
          order_id: "order-1",
          product_id: "product-2",
        },
      ],
    });
  });

  it("should find an order", async () => {
    // --- Arrange ---
    const { order, orderItem, orderRepository } = await createBaseOrder(
      "order-2",
      "customer-2",
      "product-3"
    );

    // --- Act ---
    const foundOrder = await orderRepository.find(order.id);

    // --- Assert ---
    expect(foundOrder.id).toBe(order.id);
    expect(foundOrder.customerId).toBe(order.customerId);
    expect(foundOrder.total()).toBe(order.total());
    expect(foundOrder.items.length).toBe(1);
    expect(foundOrder.items[0].id).toBe(orderItem.id);
    expect(foundOrder.items[0].name).toBe(orderItem.name);
    expect(foundOrder.items[0].price).toBe(orderItem.price);
    expect(foundOrder.items[0].quantity).toBe(orderItem.quantity);
  });

  it("should throw an error when order is not found", async () => {
    const orderRepository = new OrderRepository();
    await expect(orderRepository.find("non-existent-id")).rejects.toThrow(
      "Order not found"
    );
  });

  it("should find all orders", async () => {
    // --- Arrange ---
    const { order: order1, orderRepository } = await createBaseOrder(
      "order-3",
      "customer-3",
      "product-4"
    );
    const { order: order2 } = await createBaseOrder(
      "order-4",
      "customer-4",
      "product-5"
    );

    // --- Act ---
    const allOrders = await orderRepository.findAll();

    // --- Assert ---
    expect(allOrders.length).toBe(2);

    const found1 = allOrders.find((o) => o.id === order1.id);
    const found2 = allOrders.find((o) => o.id === order2.id);

    expect(found1).toBeDefined();
    expect(found1.total()).toBe(order1.total());

    expect(found2).toBeDefined();
    expect(found2.total()).toBe(order2.total());
  });
});
