# Security

This document describes how rmu-api-items authenticates and authorizes requests and protects secrets and sensitive data. It is intended for developers and security reviewers.

## Overview

The service exposes a REST API to the RMU Engine frontends and to rmu-api-strategic, consumes one Kafka topic and calls rmu-api-core. Every REST operation needs a valid access token except two: `GET /v1/item-modifiers/options`, which only describes the types of modifier, and `GET /v1/health`, an operational endpoint outside the contract. Requests pass through `helmet`, a request limit per client IP and, when `RMU_CORS_ORIGINS` is set, CORS for those origins only. Bodies are limited to 100 KB.

## Inbound authentication

REST requests carry an OAuth 2.0 bearer access token issued by the Keycloak realm of RMU. The service validates its RS256 signature against the JWKS of `RMU_IAM_JWK_URI`, its issuer (`RMU_IAM_ISSUER_URI`), its audience (`RMU_IAM_AUDIENCE`) and its expiry. The keys are cached.

Kafka events are not authenticated by the service: access to the broker is restricted by the network it runs in.

## Authorization

Permissions come from the `groups` claim of the token and from the realm an item belongs to:

| Who | What it allows |
| --- | --- |
| Any authenticated user | Read the global catalog and the items of the realms they read, and change and delete the items of the realms they write. |
| `rmu-user` | Also create items in the realms they write. |
| `rmu-core-law` | Read the materials and the trading tables. |
| `rmu-treasure-law` | Read the treasure tables. |
| `rmu-admin` | Everything. |
| Service account of another RMU API | Everything, as an administrator. |

An item follows its realm:

- An item with a realm is read by who reads the realm. Who writes or manages the realm creates items in it, changes them, deletes them and adds and removes their modifiers. The owner of the item gets nothing from being its owner.
- An item without a realm is part of the global catalog: every authenticated user reads it, and only an administrator creates, changes or deletes it.
- An item whose `entitySource` is `system` comes from the rulebooks: it is read like any other, and only an administrator changes it or gives an item that source.

Each item answers `access` (`read`, `write` or `manage`) with what the caller can do with it, and a listing only returns the items the caller reads.

The levels on the realms come from rmu-api-core and are kept for 30 seconds per user, so a removed share takes up to that long to count. A failure of rmu-api-core is an error of the request (`502` or `504`), never a granted access. The checks run in the command and query handlers, through the `ItemGuardPort`.

The contract declares the scopes `read` and `write`, but the service does not check scopes.

## Outbound credentials

Calls to rmu-api-core use a service token obtained from Keycloak with the client credentials flow (`RMU_IAM_TOKEN_URI`, `RMU_IAM_CLIENT_ID`, `RMU_IAM_CLIENT_SECRET`), cached until it expires. The connections to MongoDB and Kafka use what their connection settings carry.

## Secrets management

| Secret | Store | Injection |
| --- | --- | --- |
| `RMU_IAM_CLIENT_SECRET` | Environment of the deployment | Environment variable at start-up |
| `RMU_MONGO_ITEMS_URI` | Environment of the deployment | Environment variable at start-up |

No rotation procedure is defined.

## Sensitive data

The service stores the Keycloak id of the owner of each item. It stores no names, email addresses, passwords or payment data. Error responses carry a stable code and a message, never a stack trace.

The materials and the tables hold values of the rulebooks. They are not in this repository: they are imported into the database, and reading them needs the group of the rulebook they come from.

## API security profile

Frontend-to-backend for the RMU Engine frontends, which sign in with Authorization Code and PKCE, and backend-to-backend for the calls between RMU APIs. No exceptions are recorded.
