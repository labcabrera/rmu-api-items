# Persistence

This document describes how rmu-api-items stores its data. It is intended for developers and for whoever administers the database.

## Database

MongoDB, reached through Mongoose with the connection string of `RMU_MONGO_ITEMS_URI`. Locally it is the `rmu-mongo` container started from rmu-platform. The end-to-end tests use an in-memory server.

## Schema ownership

The service owns the `rmu-items` database. No other application reads or writes it through the service: the other RMU APIs get this data through the REST API and its events. The reference data (materials and tables) is loaded into the database by import scripts, outside the service.

## Data model

| Collection | Content |
| --- | --- |
| `items` | The items of the catalog. The `_id` is the identifier of the item, built from its name when it is created. Each one carries its `realmId` (indexed; null for the global catalog), its `owner`, its `entitySource`, its `version` and the dates of its creation and last change. |
| `materials` | The superior materials, one document each. |
| `trading-tables` | The negotiation table with the market conditions, and the taxes and tolls in a document of their own. |
| `treasure-tables` | One document with the random treasure tables and the standard pricing of the magic items. |

The service writes only to `items`. The other three collections are read-only for it, and an operation answers `404` while its data has not been imported.

Writes to an item use optimistic concurrency: an update is applied only while the stored `version` is still the one that was loaded, and each write adds one to it.

## Migrations

The service runs no migrations at start-up. Mongoose creates the collections and indexes it declares. Changes to stored documents are scripts applied with `make mongo-migrate` of rmu-platform, which records the ones already run.

`scripts/check-item-modifiers.mjs` is a read-only check: it lists the stored items whose modifiers break the rules of `GET /v1/item-modifiers/options`, so they can be fixed before a client sends them back in a `PATCH`.

## Data retention

An item is kept until somebody who writes its realm, or an administrator, deletes it. Deleting a realm in rmu-api-core deletes its items. There is no scheduled purge.
