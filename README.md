# fc-ddd-patterns

Projeto de estudo de **Domain-Driven Design (DDD)** com **Test-Driven Development (TDD)** em TypeScript, usando Sequelize como ORM sobre SQLite em memória para os testes.

## Pré-requisitos

- **Node.js** ≥ 16
- **npm** ≥ 8

## Instalação

```bash
npm install
```

## Executando os testes

```bash
npm test
```

O comando executa a suíte completa de testes usando o Jest.

Para rodar apenas os testes do `OrderRepository`:

```bash
npx jest order.repository.spec.ts
```

Para rodar apenas os testes dos eventos de `Customer`:

```bash
npx jest customer-events.spec.ts
```


## Conceitos aplicados

| Conceito | Onde |
|---|---|
| **Aggregate Root** | `Order` (contém `OrderItem[]`) |
| **Repository Pattern** | `OrderRepository implements OrderRepositoryInterface` |
| **Value Object** | `Address` (no contexto de Customer) |
| **TDD** | Testes escritos junto à implementação; cobertura de `create`, `update`, `find`, `findAll` |
| **DDD — Linguagem Ubíqua** | Nomes das classes e métodos refletem o domínio de negócio |
