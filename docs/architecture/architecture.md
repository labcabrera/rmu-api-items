# Architecture

This document describes how rmu-api-items is built: its architectural style, components, technology and dependencies. It is intended for developers and architects working on or reviewing the service.

## Overview

rmu-api-items holds the item catalog of RMU Engine. An item is a type of thing a character can own: a weapon, an armor, a shield, or any other good such as a tool, a herb, a poison, a gem or a mount. It has a category, its cost and other general data, the data of its category, optional blocks for what it does (container, light, poison, herb, magic and others), and the modifiers it gives to who carries it. An item belongs to a realm or to the global catalog, and that decides who reads and changes it.

The service also serves three sets of reference data that are imported, not edited through the API: the superior materials an item can be made of, the tables to buy and sell goods, and the tables to generate a random treasure. The characters that own the items, and the instances they own, belong to rmu-api-strategic.

## Architectural style

The service follows hexagonal architecture with CQRS, on the template of rmu-api-core. Each feature is a module under `src/modules/<feature>/` with four layers:

- `domain`: aggregates, value objects, domain services and events. It imports nothing from the other layers.
- `application`: commands, queries and their handlers under `cqrs/`, and the ports the handlers depend on under `ports/`.
- `infrastructure`: adapters of the ports, such as Mongo repositories and the client of rmu-api-core.
- `interfaces`: REST controllers with their DTOs under `http/`, and the Kafka consumer under `messaging/`.

Dependencies point inwards. Ports are interfaces with a `Symbol` token exported next to them, and each module binds the token to its adapter.

`src/modules/shared/` holds what every module uses: the base aggregate and repository, the domain event publisher, RSQL search, the JWT strategy and guard, the service token, the HTTP client and the error filter.

## Context

![C4 context](../diagrams/c4-context.svg)

Source: [c4-context.puml](../diagrams/c4-context.puml). Players and game masters use the RMU Engine frontends, which call this API through the gateway. rmu-api-strategic reads items, materials and tables from it. The service asks rmu-api-core for the realms a user reads and writes, stores its data in MongoDB, validates tokens issued by Keycloak and exchanges events through Kafka.

## Components

![C4 components](../diagrams/c4-component.svg)

Source: [c4-component.puml](../diagrams/c4-component.puml).

| Component | Responsibility |
| --- | --- |
| REST controllers | Expose the operations of the [OpenAPI contract](../apis/provided/rmu-api-items-v1.yaml), validate requests and map results to response DTOs. |
| Authentication | Validates access tokens. |
| Command and query handlers | Run the use cases of each module and check what the caller may do. |
| Domain model | The item, with the rules of its category, its blocks and its modifiers; and the materials and tables as read-only values. |
| Realm access | Keeps, for 30 seconds per user, the realms the user reads and writes. |
| Repository adapters | Load and save items in MongoDB with a version check, and read the materials and tables. |
| Domain event publisher | Publishes the events of the items to Kafka. |
| Event consumer | Deletes the items of a realm that rmu-api-core deleted. |
| Realm client | Asks rmu-api-core whether a realm exists and what a user may do in each realm. |

The modules are `items`, `materials`, `trading-tables` and `treasure-tables`.

## Technology stack

| Technology | Version | Purpose |
| --- | --- | --- |
| Node.js | 24 | Runtime. |
| TypeScript | 6 | Language, as ES modules. |
| NestJS | 12 | Application framework, with its CQRS, microservices, Swagger, Terminus and throttler modules. |
| Mongoose | 9 | MongoDB object modelling. |
| kafkajs | 2 | Kafka producer and consumer. |
| Passport JWT and jwks-rsa | 4 | Access token validation. |
| Joi | 18 | Validation of the environment at start-up. |
| SWC | 1 | Build, without type checking. |
| Vitest | 5 | Unit and end-to-end tests. |
| pnpm | 10 | Package manager. |

## External dependencies

| Dependency | Type | Purpose | Reference |
| --- | --- | --- | --- |
| MongoDB | Database | Stores the items, the materials and the tables. | [Persistence](persistence.md) |
| Kafka | Broker | Publishes the events of the items and receives the deletion of a realm. | [Messaging](messaging.md) |
| Keycloak | Identity provider | Issues the access tokens the service validates and its own service token. | [Security](security.md) |
| rmu-api-core | REST API | Realms and what each user may do in them. | [Integrations](integrations.md) |

## Related decisions

The project has no architectural decision records of its own under `docs/adr/` yet.
